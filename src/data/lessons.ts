import { Lesson } from "../types";

export const lessons: Lesson[] = [
  {
    id: 1,
    title: "第一課：變數與基本螢幕輸出",
    difficulty: "新手",
    estimatedTime: "10 分鐘",
    summary: "學習如何使用 print() 顯示訊息，並建立變數來暫存不同型態的資料物件。",
    concept: `### 🎯 學習目標
在本單元中，你將學會 Python 最基本也最核心的能力：**「把東西印在螢幕上」**，以及**「將資料貼上標籤儲存在記憶體中」**。

---

### 1. 輸出指令: \`print()\`
在 Python 中，若想將任何文字或數字輸出顯示在螢幕上，我們會調用內建函數 \`print()\`。文字需要用**單引號 \`'\`** 或**雙引號 \`"\`** 包裹起來：
\`\`\`python
print("哈囉，世界！")
print(42) # 也可以直接輸出整數
\`\`\`

---

### 2. 什麼是變數 (Variables)？
變數就像是一個**有名字的置物盒**。你可以把文字、數字等裝進去。在 Python 中，建立變數只需要使用**等號 \`=\`**：
*   **變數名稱** 出現在 \`=\` 的左邊（標籤名）
*   **資料內容** 出現在 \`=\` 的右邊（值）

\`\`\`python
# 建立一個變數叫 age，並把整數 18 放進去
age = 18

# 建立一個變數叫 name，並放進字串 "Allen"
name = "Allen"
\`\`\`

---

### 3. 常見的基礎資料型態 (Data Types)
Python 會自動判斷你放入變數的資料是什麼類型：
1.  **整數 (int)**: 像是 \`10\`, \`0\`, \`-5\`
2.  **浮點數 (float)**: 帶有小數點的數字，像是 \`3.14\`, \`-0.5\`
3.  **字串 (string)**: 用引號包起來的文字，像是 \`"Hello"\`, \`'Python'\`
4.  **布林值 (boolean)**: 只有 \`True\` (真) 或 \`False\` (假) 兩種狀態

---

### 4. 註解 (Comments)
在程式碼中，只要開頭是井字號 \`#\`，那一整行就會被 Python 忽略，不會被執行。這通常用來寫人類看得懂的解釋，稱為「註解」：
\`\`\`python
# 這是一行不會被執行的註解
print("這行才會執行！")
\`\`\`

---

### ✍️ 本課小練習
我們來練習建立變數，並透過印出它們把它們組合！
*   **目標**：請宣告一個變數 \`name\` 設定為 \`"Alice"\`。
*   另外宣告一個變數 \`age\` 設定為數字 \`20\`。
*   最後使用 \`print()\` 印出這句話：\`"Alice is 20 years old"\`。
*   *提示*：字串與數字不可以直接相加，你需要轉換數字為字串 \`str(age)\` 才能進行字串拼接，或者利用 \`print(name, "is", age, "years old")\` 或是 \`f"{name} is {age} years old"\`（F-string 語法）！`,
    exampleCode: `# 範例程式碼：宣告並列印變數
my_name = "Judy"
my_favorite = "Python"

# 使用 F-string 拼接 (最推薦的優雅寫法)
print(f"Hi, I am {my_name}. I love {my_favorite}!")

# 或者使用多重參數印出 (自動補空白)
print("My name is", my_name, "and I like", my_favorite)`,
    exerciseTitle: "變數拼接練習",
    exercisePrompt: "請在下方編輯器宣告 `name` 設定為 `\"Alice\"`，`age` 設定為整數 `20`。然後印出完美的字串：\n`Alice is 20 years old`",
    solutionSnippet: "name = \"Alice\"\nage = 20\nprint(f\"{name} is {age} years old\")",
    initialCode: `# ✍️ 請在這裡開始編寫你的 Python 程式碼

# 1. 建立一個名稱為 name 的變數，值設定為字串 "Alice"


# 2. 建立一個名稱為 age 的變數，值設定為整數 20


# 3. 列印出這句話："Alice is 20 years old"

`,
    expectedKeywords: ["name", "age", "Alice", "20", "years", "old"]
  },
  {
    id: 2,
    title: "第二課：基本數值運算與表達式",
    difficulty: "新手",
    estimatedTime: "12 分鐘",
    summary: "掌握加、減、乘、除，以及進階取餘數、因數與乘方運算，並學會變數的更新操作。",
    concept: `### 🎯 學習目標
電腦最強大的特色就是計算速度！在這一課，你將學會如何叫 Python 做為萬能工程計算機，並將計算結果運算完後更新回原本的變數中。

---

### 1. 數學四則運算
Python 支援基本的數學運算，優先順序跟小學數學一樣：**先乘除、後加減**，還可以用**括號 \`()\`** 來強迫先算。

| 運算子 | 說明 | 範例 | 結果 |
|:---:|:---|:---|:---|
| \`+\` | 加法 | \`5 + 3\` | \`8\` |
| \`-\` | 減法 | \`10 - 4\` | \`6\` |
| \`*\` | 乘法 | \`4 * 3\` | \`12\` |
| \`/\` | 除法 (回傳浮點數) | \`7 / 2\` | \`3.5\` |
| \`//\` | 整除 (只留整數商數) | \`7 // 2\` | \`3\` |
| \`%\` | 取餘數 | \`7 % 2\` | \`1\` |
| \`**\` | 冪次 (次平方) | \`2 ** 3\` (2的3次方) | \`8\` |

---

### 2. 字串與乘法
在 Python 中，乘法居然也能用在字串上！這能讓你快速重複文字：
\`\`\`python
print("Hello! " * 3)
# 螢幕會顯示：Hello! Hello! Hello! 
\`\`\`

---

### 3. 變數累加與簡寫
我們常常會更新變數原有的值，例如：
\`\`\`python
score = 100
# 增加 10 分
score = score + 10
print(score) # 110

# Python 提供了快捷寫法：
score += 10 # 等同於 score = score + 10
score -= 5  # 等同於 score = score - 5
\`\`\`

---

### ✍️ 本課小練習
我們要寫個小算法來計算長方形的面積。
*   **已知**：長方形的底部寬度 \`b\` 為 \`15\`，高度 \`h\` 為 \`8\`。
*   **公式**：面積 \`area = 寬 * 高\`。
*   底與高的變數已為你設定好，請套用公式計算出 \`area\`，最後印出：
    *   \`"Area is 120"\`（請直接拼接，注意不要寫死成 "120"，必須是用 area 變數印出的喔！）`,
    exampleCode: `# 範例程式：計算正方形周長
side_length = 5
perimeter = side_length * 4
print(f"Perimeter is {perimeter}") # 輸出 Perimeter is 20`,
    exerciseTitle: "計算長方形面積",
    exercisePrompt: "計算底為 15、高為 8 的長方形面積，儲存在 `area` 變數中並列印輸出 `Area is 120`。",
    solutionSnippet: "b = 15\nh = 8\narea = b * h\nprint(f\"Area is {area}\")",
    initialCode: `b = 15
h = 8

# ✍️ 請在下方計算面積，寫入變數 area，並印出 "Area is [計算結果]"

`,
    expectedKeywords: ["area", "15", "8", "Area is"]
  },
  {
    id: 3,
    title: "第三課：條件分支判斷與排版縮排",
    difficulty: "入門",
    estimatedTime: "15 分鐘",
    summary: "理解 Python 如何做出決策！學習縮排語法、比較運算子及 if-elif-else 機制。",
    concept: `### 🎯 學習目標
程式之所以看起來「聰明」，是因為它能依據狀況做出不同選擇。這堂課你將學會最知名的 **條件決策分支 (Conditionals)**。

---

### 1. 條件判斷金三角：\`if\`、\`elif\`、\`else\`
在 Python 中，控制流程的結構如下：
*   **\`if\` (如果)**: 後面放一個條件，如果條件是真的 (True)，就執行底下的事情。
*   **\`elif\` (否則如果)**: 如果前面的不符合，但符合這個條件，就做底下的事。（可多個）
*   **\`else\` (否則)**: 如果以上都不符合，就做這件事。（最後只能有一個）

\`\`\`python
age = 15
if age >= 18:
    print("你可以看輔導級電影")
else:
    print("你年齡不夠喔")
\`\`\`

---

### 2. ⚠️ 重中之重：縮排 (Indentation)
在其他語言，我們用大括號 \`{}\` 來決定範圍。但在 Python，我們使用**四個空白格** (縮排)！
*   在條件判斷句（\`if\`, \`elif\`, \`else\`）的句尾，必須加上**冒號 \`:\`**。
*   按 Enter 換行後，所有屬於該條路徑的動作，**必須統一往內縮排 4 個空白鍵**（鍵盤上的 Tab 鍵）。
*   一旦縮排不一致，Python 會報錯：\`IndentationError\`。

---

### 3. 比較運算子 (Comparison Operators)
條件句通常由比較運算子組成：
*   \`==\` : 等於（注意！單個 \`=\` 是指指派，兩個 \`==\` 才是比大小的相等）
*   \`!=\` : 不等於
*   \`>\` / \`<\` : 大於 / 小於
*   \`>=\` / \`<=\` : 大於等於 / 小於等於

---

### ✍️ 本課小練習
我們給定一個學生的考試分數 \`score\` 為 \`85\`。
請撰寫一個 conditional 控制流：
*   如果分數大於或等於 \`90\`：請印出 \`"A"\`
*   如果分數在 \`85\` 到 \`89\` 之間（含 \`85\`）：請印出 \`"B"\`
*   其餘的分數（小於 \`85\`）：請印出 \`"C"\`

請注意維持標準縮排，在 \`score = 85\` 的當下，這段程式應該印出 \`B\`！`,
    exampleCode: `# 範例程式：判斷奇數與偶數
number = 7
if number % 2 == 0:
    print("偶數")
else:
    print("奇數")`,
    exerciseTitle: "成績階級判定器",
    exercisePrompt: "給定一變數 `score = 85`。請用 `if-elif-else` 邏輯，當 score >= 90 印出 `A`，score 在 85 ~ 89 之間印出 `B`，其餘印出 `C`。",
    solutionSnippet: "score = 85\nif score >= 90:\n    print(\"A\")\nelif score >= 85:\n    print(\"B\")\nelse:\n    print(\"C\")",
    initialCode: `score = 85

# ✍️ 請在下方開始編寫判斷邏輯（注意縮排與冒號）

`,
    expectedKeywords: ["if", "elif", "else", "score", "85", "print", ":"]
  },
  {
    id: 4,
    title: "第四課：迴圈遍歷與控制 (For & While)",
    difficulty: "入門",
    estimatedTime: "15 分鐘",
    summary: "教你如何讓程式不知疲倦地重複執行。學習 for 搭配 range 函數及 while 迴圈指令。",
    concept: `### 🎯 學習目標
如果我們要印 100 萬次文章，不可能複製 100 萬行程式。迴圈（Loop）能讓電腦自動重複做相同的事。

---

### 1. \`for\` 迴圈與指定次數
當我們知道**總共要做幾遍**，最常使用 \`for\` 搭配 \`range()\`。
*   \`range(5)\` 會產生 \`0, 1, 2, 3, 4\`（總共5個數字，**從0開始，不含5**）。
*   範例：
\`\`\`python
for i in range(3):
    print("這是第", i, "次執行")
# 輸出：
# 這是第 0 次執行
# 這是第 1 次執行
# 這是第 2 次執行
\`\`\`

---

### 2. 進階 \`range()\` 起迄點
*   \`range(2, 6)\` 會從 \`2\` 開始到 \`5\`（不含6），即：\`2, 3, 4, 5\`。
*   \`range(1, 10, 2)\` 則是以 step=2 為間隔，即 \`1, 3, 5, 7, 9\`。

---

### 3. \`while\` 迴圈 (只要條件成立就一直做)
如果你不知道具體要幾遍，只由**某個變數條件**決定何時停止，使用 \`while\`：
\`\`\`python
count = 1
while count <= 3:
    print("倒數:", count)
    count += 1 # ⚠️ 這行太關鍵了，如果忘了加，count 一直是 1，程式將陷入永無止境的當機 (Deadloop)！
\`\`\`

---

### ✍️ 本課小練習
我們要寫程式計算從 **1 累加到 10 的總和** (1+2+3+...+10)。
*   請宣告一個暫存總和的變數 \`total = 0\`。
*   使用 \`for\` 迴圈，遍歷數字 \`1\` 到 \`10\`。
*   在迴圈中，將每一個數字加到 \`total\` 之中。
*   迴圈結束後，請印出這句話：\`"Sum is [最後計算結果]"\`（應該是 55）。
*   *提示*：\`range(1, 11)\` 可以產生 1 到 10 的數字序列！`,
    exampleCode: `# 範例：計算 1 到 5 的平方
for x in range(1, 6):
    print(f"{x} 的平方是 {x ** 2}")`,
    exerciseTitle: "1 到 10 累加器",
    exercisePrompt: "利用迴圈，將 1 到 10 的所有數字全部加總到 `total` 中，最後在全域印出：`Sum is 55`。",
    solutionSnippet: "total = 0\nfor i in range(1, 11):\n    total += i\nprint(f\"Sum is {total}\")",
    initialCode: `total = 0

# ✍️ 請在這裡建立一個迴圈，累加 1 到 10，並在迴圈外輸出 "Sum is [累加結果]"

`,
    expectedKeywords: ["for", "in", "range", "total", "Sum is"]
  },
  {
    id: 5,
    title: "第五課：串列與序列容器家族 (Lists)",
    difficulty: "基礎",
    estimatedTime: "18 分鐘",
    summary: "學習 Python 最強大的資料容器「串列」，包含索引用法、添加元素與如何走查串列中所有物件。",
    concept: `### 🎯 學習目標
之前你一次只能在變數盒塞入一個值。那如果有 50 個學生的名字呢？這時候就需要 **串列 (List)**，就像是一列火車，能載好幾節不同資料的車廂。

---

### 1. 怎麼建立一個 List？
我們使用中括號 \`[]\` 來包裹資料，並用逗號 \`,\` 隔開多個項目：
\`\`\`python
names = ["Allen", "Bob", "Cindy"]
numbers = [10, 20, 30]
\`\`\`

---

### 2. 索引位置 (Index)：尋找單一元素
串列中每節車廂都有序號。
*   **⚠️ 第一節車廂的索引值是 \`0\` 喔！**（程式界都從0數起）
*   第二節是 \`1\`，依此類推。
*   你也可以從屁股數回來：\`-1\` 代表最後一節！

\`\`\`python
fruits = ["蘋果", "香蕉", "西瓜"]
print(fruits[0])  # 蘋果
print(fruits[1])  # 香蕉
print(fruits[-1]) # 西瓜
\`\`\`

---

### 3. 動態改造：修改、新增、看長度
*   **修改車廂內容**：\`fruits[0] = "水蜜桃"\`
*   **加裝新車廂**：\`.append(項目)\` 會將物件接到最尾端：
    \`\`\`python
    fruits.append("芒果")
    \`\`\`
*   **計算總共有幾節**：\`len(fruits)\` 回傳整數長度。

---

### 4. 走查整條串列
使用 \`for x in 串列:\` 可以逐一將車廂載運的東西撈出來：
\`\`\`python
for fruit in fruits:
    print("我喜歡吃", fruit)
\`\`\`

---

### ✍️ 本課小練習
你有一組顏色陣列為 \`colors = ["Red", "Blue"]\`。
*   請使用 \`.append()\`，將 \`"Green"\` 這個字串加到該串列的尾端。
*   新增後，請依循以下格式，印出第二個顏色(索引為 1)與串列總長度：
    *   輸出格式應為：\`Item: [顏色名稱], Length: [串列長度]\`。例如新增後，第二個應是 Blue，長度為 3。
    *   預期結果應顯示：\`Item: Blue, Length: 3\`。`,
    exampleCode: `# 範例：購物車操作
cart = ["書本", "筆電"]
cart.append("滑鼠")
print("購物車長度為：", len(cart))
print("第一個買的是：", cart[0])`,
    exerciseTitle: "串列新增與定位",
    exercisePrompt: "在 colors 中追加 \"Green\"。接著印出字串：`Item: Blue, Length: 3` (必須利用 colors 的索引與其 len() 函數來動態取得「Blue」與「3」)",
    solutionSnippet: "colors = [\"Red\", \"Blue\"]\ncolors.append(\"Green\")\nprint(f\"Item: {colors[1]}, Length: {len(colors)}\")",
    initialCode: `colors = ["Red", "Blue"]

# ✍️ 1. 請將 "Green" 字串添加（append）到 colors 中


# ✍️ 2. 印出格式：Item: [索引1元素], Length: [串列長度]

`,
    expectedKeywords: ["colors", "append", "Green", "len", "1", "Item: Blue", "Length: 3"]
  },
  {
    id: 6,
    title: "第六課：自訂程式模組 ── 函數 (Functions)",
    difficulty: "基礎",
    estimatedTime: "20 分鐘",
    summary: "學會將重複的流程封裝成「自訂功能元件」。掌握 def 宣告、傳入引數及 return 的回傳威力。",
    concept: `### 🎯 學習目標
當寫的程式越來越龐大，很多相同的步驟（例如計算折扣、格式化文字）重複出現，我們不希望複製貼上。**函數 (Function)** 就是為了解決這個問題，把長相相同的邏輯打包。

---

### 1. 怎麼自訂函數？
在 Python 中，我們使用關鍵字 \`def\` (Define) 來定義：
*   **名稱**：跟在 \`def\` 後面。
*   **參數 (Parameters)**：圓括號內，是該函數接收的輸入變數。
*   **縮排**：跟條件句一樣，底下做事的程式都要往內縮排 4 個空白。

\`\`\`python
def greet(name):
    print("您好，" + name + "！")
\`\`\`

---

### 2. 呼叫 (Call) 與執行
定義好函數後，如果不去叫它，它就像一個沈睡的工具箱。我們需要使用專門的圓括號去「呼叫」它運轉：
\`\`\`python
# 呼叫並帶入名字
greet("小明") # 輸出 "您好，小明！"
greet("小華") # 輸出 "您好，小華！"
\`\`\`

---

### 3. 熱門回傳觀念：\`return\`
有時候呼叫函數，我們不想要它只是印在螢幕上，而是希望它運算完後**「交還一個答案」**，我們可以用這答案再去做別的運算。這時我們會用 \`return\` (回傳)：
\`\`\`python
def add(a, b):
    result = a + b
    return result # 把答案拋出去，並退出此函數

# 接收拋出的答案
total_price = add(150, 70)
print("總金額:", total_price) # 220
\`\`\`

---

### ✍️ 本課小練習
我們要寫個神奇的函數叫做 \`double_sum(x, y)\`：
*   請定義一個函數叫 \`double_sum\`，它接收兩個參數 \`x\` 與 \`y\`。
*   在其內部，計算這兩個數字的**總和之兩倍**，亦即 \`2 * (x + y)\`，並使用 \`return\` 回傳這個計算結果。
*   請不要在函數內部 print 東西，而是在函數外部：
    *   呼叫此函數，傳入參數 \`5\` 與 \`7\`。
    *   用變數把回傳的答案裝起來，並在最外層印出：\`"Result is 24"\` (利用計算出來的變數)。`,
    exampleCode: `# 範例：華氏溫度轉攝氏溫度
def f_to_c(f):
    c = (f - 32) * 5 / 9
    return c

temp = f_to_c(95)
print(f"95°F 等於 攝氏 {temp} 度")`,
    exerciseTitle: "雙倍數值加總器",
    exercisePrompt: "撰寫自訂函數 `double_sum(x, y)`，計算並 return 其和的兩倍。隨後以 `5` 和 `7` 當作引數呼叫它，並印出最後結果：`Result is 24`。",
    solutionSnippet: "def double_sum(x, y):\n    return 2 * (x + y)\n\nans = double_sum(5, 7)\nprint(f\"Result is {ans}\")",
    initialCode: `# ✍️ 1. 定義您的 double_sum 函數，傳入參數 x, y，回傳 2 * (x + y)


# ✍️ 2. 呼叫函數，傳入 5 與 7，取得結果儲存在變數


# ✍️ 3. 將結果列印，符合格式 "Result is [變數]"

`,
    expectedKeywords: ["def", "double_sum", "return", "5", "7", "Result is 24"]
  }
];
