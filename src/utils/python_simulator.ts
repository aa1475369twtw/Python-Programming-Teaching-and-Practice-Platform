import { SimulationResult } from "../types";

export function runPythonSimulator(code: string): SimulationResult {
  const outputLines: string[] = [];
  const variables: Record<string, any> = {};
  const lines = code.split("\n");
  
  // Clean comments and find function definitions
  const cleanLines = lines.map(line => {
    // Keep space indent but remove comment (unless it's inside a string)
    const commentIndex = line.indexOf("#");
    if (commentIndex === -1) return line;
    // Check if # is inside string
    const beforeComment = line.substring(0, commentIndex);
    const quoteCountSingle = (beforeComment.match(/'/g) || []).length;
    const quoteCountDouble = (beforeComment.match(/"/g) || []).length;
    if (quoteCountSingle % 2 !== 0 || quoteCountDouble % 2 !== 0) {
      return line; // Probably inside a string
    }
    return beforeComment;
  });

  try {
    let i = 0;
    while (i < cleanLines.length) {
      const line = cleanLines[i];
      const trimmed = line.trim();
      if (!trimmed) {
        i++;
        continue;
      }

      // 1. Check for function definitions (Lesson 6)
      if (trimmed.startsWith("def ")) {
        const funcMatch = trimmed.match(/def\s+([a-zA-Z0-9_]+)\s*\(([^)]*)\)\s*:/);
        if (funcMatch) {
          const funcName = funcMatch[1];
          const params = funcMatch[2].split(",").map(p => p.trim()).filter(p => p !== "");
          
          // Collect function body
          const body: string[] = [];
          i++;
          while (i < cleanLines.length) {
            const nextLine = cleanLines[i];
            if (nextLine.trim() === "") {
              i++;
              continue;
            }
            // If the line is not indented, the function block ends
            const spaces = nextLine.search(/\S/);
            if (spaces > 0) {
              body.push(nextLine);
              i++;
            } else {
              break;
            }
          }
          
          // Register function in variable store
          variables[funcName] = {
            type: "function",
            params,
            body
          };
          continue; // Already advanced pointer
        }
      }

      // 2. Variable declaration/assignment (e.g. x = 10, colors = ["Red", "Blue"], area = b * h, x += 1)
      if (trimmed.includes("=") && !trimmed.startsWith("if ") && !trimmed.startsWith("elif ") && !trimmed.includes("==") && !trimmed.includes(">=") && !trimmed.includes("<=")) {
        // Check for updates +=, -=, *=, /=
        let isUpdate = false;
        let updateOperator = "";
        let splitChar = "=";
        
        if (trimmed.includes("+=")) { isUpdate = true; updateOperator = "+"; splitChar = "+="; }
        else if (trimmed.includes("-=")) { isUpdate = true; updateOperator = "-"; splitChar = "-="; }
        else if (trimmed.includes("*=")) { isUpdate = true; updateOperator = "*"; splitChar = "*="; }
        else if (trimmed.includes("/=")) { isUpdate = true; updateOperator = "/"; splitChar = "/="; }

        const parts = trimmed.split(splitChar);
        const varName = parts[0].trim();
        const expr = parts[1].trim();

        if (validateVarName(varName)) {
          const evaluatedVal = evaluateExpression(expr, variables);
          
          if (isUpdate) {
            const currentVal = variables[varName] !== undefined ? variables[varName] : 0;
            if (updateOperator === "+") variables[varName] = currentVal + evaluatedVal;
            else if (updateOperator === "-") variables[varName] = currentVal - evaluatedVal;
            else if (updateOperator === "*") variables[varName] = currentVal * evaluatedVal;
            else if (updateOperator === "/") variables[varName] = currentVal / evaluatedVal;
          } else {
            variables[varName] = evaluatedVal;
          }
          i++;
          continue;
        }
      }

      // 3. List appending colors.append("Green")
      if (trimmed.includes(".append(") && trimmed.endsWith(")")) {
        const dotIndex = trimmed.indexOf(".append(");
        const listName = trimmed.substring(0, dotIndex).trim();
        const itemExpr = trimmed.substring(dotIndex + 8, trimmed.length - 1).trim();
        
        if (variables[listName] && Array.isArray(variables[listName])) {
          const itemVal = evaluateExpression(itemExpr, variables);
          variables[listName].push(itemVal);
          i++;
          continue;
        }
      }

      // 4. Loops (Lesson 4) "for i in range(1, 11):"
      if (trimmed.startsWith("for ") && trimmed.endsWith(":")) {
        const loopMatch = trimmed.match(/for\s+([a-zA-Z0-9_]+)\s+in\s+range\s*\(([^)]*)\)\s*:/);
        if (loopMatch) {
          const loopVar = loopMatch[1];
          const rangeArgsStr = loopMatch[2].split(",").map(a => a.trim());
          
          let start = 0;
          let end = 0;
          let step = 1;

          if (rangeArgsStr.length === 1) {
            end = Number(evaluateExpression(rangeArgsStr[0], variables));
          } else if (rangeArgsStr.length === 2) {
            start = Number(evaluateExpression(rangeArgsStr[0], variables));
            end = Number(evaluateExpression(rangeArgsStr[1], variables));
          } else if (rangeArgsStr.length === 3) {
            start = Number(evaluateExpression(rangeArgsStr[0], variables));
            end = Number(evaluateExpression(rangeArgsStr[1], variables));
            step = Number(evaluateExpression(rangeArgsStr[2], variables));
          }

          // Gather loop body
          const bodyLines: string[] = [];
          i++;
          while (i < cleanLines.length) {
            const nextLine = cleanLines[i];
            if (nextLine.trim() === "") {
              i++;
              continue;
            }
            const spaces = nextLine.search(/\S/);
            if (spaces > 0) {
              bodyLines.push(nextLine);
              i++;
            } else {
              break;
            }
          }

          // Execute loop body sequentially
          for (let val = start; val < end; val += step) {
            variables[loopVar] = val;
            runSubBlock(bodyLines, variables, outputLines);
          }
          continue;
        }
      }

      // 5. Conditional statements (Lesson 3)
      if (trimmed.startsWith("if ") && trimmed.endsWith(":")) {
        const conditions: { cond: string, body: string[] }[] = [];
        
        // Match condition for first 'if'
        const ifCond = trimmed.substring(3, trimmed.length - 1).trim();
        const ifBody: string[] = [];
        
        i++;
        while (i < cleanLines.length) {
          const nextLine = cleanLines[i];
          if (nextLine.trim() === "") { i++; continue; }
          const spaces = nextLine.search(/\S/);
          if (spaces > 0) {
            ifBody.push(nextLine);
            i++;
          } else {
            break;
          }
        }
        conditions.push({ cond: ifCond, body: ifBody });

        // Collect optional 'elif' streams and final 'else'
        while (i < cleanLines.length) {
          const nextTrimmed = cleanLines[i].trim();
          if (nextTrimmed.startsWith("elif ") && nextTrimmed.endsWith(":")) {
            const elifCond = nextTrimmed.substring(5, nextTrimmed.length - 1).trim();
            const elifBody: string[] = [];
            i++;
            while (i < cleanLines.length) {
              const nextLine = cleanLines[i];
              if (nextLine.trim() === "") { i++; continue; }
              const spaces = nextLine.search(/\S/);
              if (spaces > 0) {
                elifBody.push(nextLine);
                i++;
              } else {
                break;
              }
            }
            conditions.push({ cond: elifCond, body: elifBody });
          } else if (nextTrimmed.startsWith("else:") || nextTrimmed.startsWith("else :")) {
            const elseBody: string[] = [];
            i++;
            while (i < cleanLines.length) {
              const nextLine = cleanLines[i];
              if (nextLine.trim() === "") { i++; continue; }
              const spaces = nextLine.search(/\S/);
              if (spaces > 0) {
                elseBody.push(nextLine);
                i++;
              } else {
                break;
              }
            }
            conditions.push({ cond: "True", body: elseBody }); // else represents truth fallback
            break;
          } else {
            break; // No more conditionals branches
          }
        }

        // Evaluate branches and execute the first true branch
        let branchCrashed = false;
        for (const branch of conditions) {
          const truth = evaluateBooleanExpression(branch.cond, variables);
          if (truth) {
            runSubBlock(branch.body, variables, outputLines);
            break;
          }
        }
        continue;
      }

      // 6. Basic standalone function call or prints
      if (trimmed.startsWith("print(") && trimmed.endsWith(")")) {
        const inner = trimmed.substring(6, trimmed.length - 1).trim();
        const printOutput = executePrintStatement(inner, variables);
        outputLines.push(printOutput);
      } else if (trimmed.includes("(") && trimmed.endsWith(")")) {
        // Run standalone function call e.g. double_sum(5, 7)
        evaluateExpression(trimmed, variables);
      }

      i++;
    }

    // Convert variable states to client display string
    const stringifiedVars: Record<string, string> = {};
    for (const key of Object.keys(variables)) {
      const val = variables[key];
      if (val !== undefined && typeof val !== "function") {
        stringifiedVars[key] = JSON.stringify(val);
      }
    }

    return {
      success: true,
      output: outputLines.join("\n"),
      variables: stringifiedVars
    };

  } catch (error: any) {
    return {
      success: false,
      output: outputLines.join("\n"),
      error: error?.message || "SyntaxError: 語法錯誤，請檢查符號與拼字是否正確。",
      variables: {}
    };
  }
}

// Check variable syntax
function validateVarName(name: string): boolean {
  return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name);
}

// Run a list of inner indented code lines
function runSubBlock(block: string[], vars: Record<string, any>, outputLines: string[]) {
  // Read basic lines from the sub-block, stripping the standard indent
  let indent = -1;
  const processedLines = block.map(line => {
    if (line.trim() === "") return "";
    const leadingSpaces = line.search(/\S/);
    if (indent === -1 || leadingSpaces < indent) {
      indent = leadingSpaces;
    }
    return line;
  }).map(line => {
    if (line === "") return "";
    return line.substring(indent);
  });

  const subCode = processedLines.join("\n");
  const subResult = runPythonSimulator(subCode); // recursive invoke on same variables
  // Sync variables
  const parsedSubResult = runPythonSimulator_with_scope(subCode, vars, outputLines);
}

function runPythonSimulator_with_scope(code: string, vars: Record<string, any>, outputLines: string[]) {
  const lines = code.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) { i++; continue; }

    // Print
    if (trimmed.startsWith("print(") && trimmed.endsWith(")")) {
      const inner = trimmed.substring(6, trimmed.length - 1).trim();
      outputLines.push(executePrintStatement(inner, vars));
    }
    // Assignment or math accumulation
    else if (trimmed.includes("=") && !trimmed.includes("==") && !trimmed.includes(">=") && !trimmed.includes("<=")) {
      let isUpdate = false;
      let updateOperator = "";
      let splitChar = "=";
      
      if (trimmed.includes("+=")) { isUpdate = true; updateOperator = "+"; splitChar = "+="; }
      else if (trimmed.includes("-=")) { isUpdate = true; updateOperator = "-"; splitChar = "-="; }
      const parts = trimmed.split(splitChar);
      const varName = parts[0].trim();
      const expr = parts[1].trim();

      if (validateVarName(varName)) {
        const val = evaluateExpression(expr, vars);
        if (isUpdate) {
          const currentVal = vars[varName] !== undefined ? vars[varName] : 0;
          vars[varName] = updateOperator === "+" ? currentVal + val : currentVal - val;
        } else {
          vars[varName] = val;
        }
      }
    }
    // Append to list
    else if (trimmed.includes(".append(") && trimmed.endsWith(")")) {
      const dotIndex = trimmed.indexOf(".append(");
      const listName = trimmed.substring(0, dotIndex).trim();
      const itemExpr = trimmed.substring(dotIndex + 8, trimmed.length - 1).trim();
      
      if (vars[listName] && Array.isArray(vars[listName])) {
        const itemVal = evaluateExpression(itemExpr, vars);
        vars[listName].push(itemVal);
      }
    }
    i++;
  }
}

// Evaluate values: numbers, string values, variables operations
function evaluateExpression(expr: string, vars: Record<string, any>): any {
  expr = expr.trim();
  if (expr === "") return undefined;

  // Single value strings e.g. "Alice", 'Blue'
  if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
    return expr.substring(1, expr.length - 1);
  }

  // Bracket Lists e.g. ["Red", "Bob"]
  if (expr.startsWith("[") && expr.endsWith("]")) {
    const itemsStr = expr.substring(1, expr.length - 1).split(",");
    return itemsStr.map(item => evaluateExpression(item.trim(), vars)).filter(x => x !== undefined);
  }

  // Numeric check
  if (!isNaN(Number(expr))) {
    return Number(expr);
  }

  // Boolean check
  if (expr === "True") return true;
  if (expr === "False") return false;

  // List indexing lookup: colors[1] or colors[len(colors) - 1]
  if (expr.includes("[") && expr.endsWith("]")) {
    const bracketIndex = expr.indexOf("[");
    const listName = expr.substring(0, bracketIndex).trim();
    const indexExpr = expr.substring(bracketIndex + 1, expr.length - 1).trim();
    
    if (vars[listName] && Array.isArray(vars[listName])) {
      const index = Number(evaluateExpression(indexExpr, vars));
      return vars[listName][index];
    }
  }

  // len(colors) check
  if (expr.startsWith("len(") && expr.endsWith(")")) {
    const arg = expr.substring(4, expr.length - 1).trim();
    const listObj = vars[arg];
    if (Array.isArray(listObj)) {
      return listObj.length;
    }
  }

  // F-string parsing f"Area is {area}" or f"Item: {colors[1]}"
  if (expr.startsWith('f"') && expr.endsWith('"') || expr.startsWith("f'") && expr.endsWith("'")) {
    let fContent = expr.substring(2, expr.length - 1);
    // Find braces and evaluate dynamically
    const regex = /\{([^}]+)\}/g;
    let match;
    while ((match = regex.exec(expr)) !== null) {
      const braceExpr = match[1];
      const val = evaluateExpression(braceExpr, vars);
      fContent = fContent.replace(`{${braceExpr}}`, val !== undefined ? String(val) : "");
    }
    return fContent;
  }

  // Function calls e.g. double_sum(5, 7)
  if (expr.includes("(") && expr.endsWith(")")) {
    const openBracket = expr.indexOf("(");
    const funcName = expr.substring(0, openBracket).trim();
    const argsStr = expr.substring(openBracket + 1, expr.length - 1).split(",");
    
    if (vars[funcName] && vars[funcName].type === "function") {
      const funcObj = vars[funcName];
      const evaluatedArgs = argsStr.map(arg => evaluateExpression(arg.trim(), vars));
      
      // Inject parameters in temporary local environment scope
      const localVars = { ...vars };
      funcObj.params.forEach((paramName: string, idx: number) => {
        localVars[paramName] = evaluatedArgs[idx];
      });

      // Run function lines
      let returnValue: any = undefined;
      const funcLines = funcObj.body;
      for (const fLine of funcLines) {
        const fTrimmed = fLine.trim();
        if (fTrimmed.startsWith("return ")) {
          const retExpr = fTrimmed.substring(7).trim();
          returnValue = evaluateExpression(retExpr, localVars);
          break;
        } else {
          // Assignment or list operations inside function lines
          if (fTrimmed.includes("=") && !fTrimmed.includes("==")) {
            const fParts = fTrimmed.split("=");
            const fVar = fParts[0].trim();
            const fExpr = fParts[1].trim();
            localVars[fVar] = evaluateExpression(fExpr, localVars);
          }
        }
      }
      return returnValue;
    }
  }

  // Math Expression Evaluator
  // Simple evaluation by replacing declared variables with their real numeric values, and checking arithmetic operators
  let mathExpr = expr;
  const sortedVarNames = Object.keys(vars).sort((a, b) => b.length - a.length); // Avoid partial replacing
  
  for (const vKey of sortedVarNames) {
    const vVal = vars[vKey];
    if (typeof vVal === "number" || typeof vVal === "string") {
      // Safely replace in math expression
      const escapedKey = vKey.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const reg = new RegExp(`\\b${escapedKey}\\b`, 'g');
      mathExpr = mathExpr.replace(reg, String(vVal));
    }
  }

  // Support python double star: **
  if (mathExpr.includes("**")) {
    mathExpr = mathExpr.replace(/(\d+)\s*\*\*\s*(\d+)/g, "Math.pow($1, $2)");
  }

  try {
    // Basic math check
    if (/^[0-9+\-*/().\s,]+$/.test(mathExpr) || mathExpr.includes("Math.pow")) {
      // Safe to evaluate basic arithmetic values using Function constructor
      const mathValue = new Function(`return (${mathExpr})`)();
      if (!isNaN(mathValue)) {
        return mathValue;
      }
    }
    // String addition (string concatenation) e.g. name + " block"
    else if (mathExpr.includes("+")) {
      // Evaluate pieces individually
      const pieces = expr.split("+").map(p => p.trim());
      let combined = "";
      for (const piece of pieces) {
        const val = evaluateExpression(piece, vars);
        combined += val !== undefined ? String(val) : "";
      }
      return combined;
    }
  } catch (err) {
    // If not evaluatable math, return raw or variable lookup
  }

  // Basic Variable Lookup
  if (vars[expr] !== undefined) {
    return vars[expr];
  }

  return undefined;
}

// Evaluate boolean formulas e.g. score >= 90
function evaluateBooleanExpression(cond: string, vars: Record<string, any>): boolean {
  cond = cond.trim();
  if (cond === "True") return true;
  if (cond === "False") return false;

  const operators = ["==", "!=", ">=", "<=", ">", "<"];
  let operator = "";
  for (const op of operators) {
    if (cond.includes(op)) {
      operator = op;
      break;
    }
  }

  if (operator !== "") {
    const parts = cond.split(operator);
    const leftVal = evaluateExpression(parts[0].trim(), vars);
    const rightVal = evaluateExpression(parts[1].trim(), vars);

    if (leftVal !== undefined && rightVal !== undefined) {
      if (operator === "==") return leftVal == rightVal;
      if (operator === "!=") return leftVal != rightVal;
      if (operator === ">=") return Number(leftVal) >= Number(rightVal);
      if (operator === "<=") return Number(leftVal) <= Number(rightVal);
      if (operator === ">") return Number(leftVal) > Number(rightVal);
      if (operator === "<") return Number(leftVal) < Number(rightVal);
    }
  }

  return false;
}

// Format the elements inside a print() call
function executePrintStatement(inner: string, vars: Record<string, any>): string {
  inner = inner.trim();
  if (inner === "") return "";

  // Check if printing F-string f"Result is {ans}" or similar
  if (inner.startsWith('f"') && inner.endsWith('"') || inner.startsWith("f'") && inner.endsWith("'")) {
    return String(evaluateExpression(inner, vars));
  }

  // Handle multiple arguments in print(name, "is", age)
  // Split by commas, taking care of brackets or strings
  const args: string[] = [];
  let current = "";
  let insideQuotes = false;
  let quoteChar = "";
  let bracketDepth = 0;

  for (let c = 0; c < inner.length; c++) {
    const char = inner[c];
    if ((char === '"' || char === "'") && (c === 0 || inner[c - 1] !== "\\")) {
      if (!insideQuotes) {
        insideQuotes = true;
        quoteChar = char;
      } else if (char === quoteChar) {
        insideQuotes = false;
      }
    }
    if (char === "[" || char === "(") {
      if (!insideQuotes) bracketDepth++;
    }
    if (char === "]" || char === ")") {
      if (!insideQuotes) bracketDepth--;
    }

    if (char === "," && !insideQuotes && bracketDepth === 0) {
      args.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim() !== "") {
    args.push(current.trim());
  }

  const printedVals = args.map(arg => {
    const val = evaluateExpression(arg, vars);
    if (val === undefined) {
      // Fallback: is it raw name lookups?
      return arg;
    }
    if (Array.isArray(val)) {
      // Python list presentation style: ['Red', 'Blue', 'Green']
      return "[" + val.map(v => typeof v === 'string' ? `'${v}'` : String(v)).join(", ") + "]";
    }
    return String(val);
  });

  return printedVals.join(" ");
}
