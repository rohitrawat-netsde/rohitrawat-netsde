import type { BlogPost } from './blogsPortal';

export const SQL_BASICS_BLOGS: BlogPost[] = [
  {
    id: 'blog-sql-01-setup',
    title: '01. SQL Server Setup: CREATE DATABASE, Tables, Constraints (PK, FK, CHECK, UNIQUE) & Practice Schema',
    course: 'SQL',
    level: 'Beginner',
    status: 'Published',
    summary:
      'PracticeShopDB banane ka complete runnable SSMS script (Customers, Employees, Orders, Inventory, WarrantyClaims) aur Primary Key, Foreign Key, UNIQUE, CHECK, DEFAULT constraints ka architecture.',
    theoryDefinition:
      'Relational databases enforce data integrity at the schema layer using declarative constraints: PRIMARY KEY (non-null unique row identity, creating a clustered index by default), FOREIGN KEY (referential integrity preventing orphan child rows), UNIQUE (allowing at most one NULL in SQL Server), CHECK (domain validation predicates), and DEFAULT (fallback values). Choosing proper types such as INT IDENTITY, DECIMAL(12,2) for money, DATETIME2 for UTC timestamps, and NVARCHAR vs VARCHAR prevents precision loss and storage bloat.',
    hinglishContent: `Agar aapko SQL Server ke saare concepts — Joins, CTE, Indexes, Transactions, Stored Procedures — apne laptop ke SSMS (SQL Server Management Studio) ya Azure Data Studio par practically run karke test karne hain, toh sabse pehle ek clean relational database hona chahiye! Is lesson ka T-SQL script run karte hi poora PracticeShopDB database aur saari sample tables ready ho jayengi.

Diagram me schema relations aur key constraints ko step-by-step samjhein:

1. Data Types Choose Karne Ke Rules:
- Paisa / Amount store karne ke liye kabhi 'FLOAT' mat lagao — hamesha **'DECIMAL(12, 2)'** use karo taaki 0.1 + 0.2 rounding error na aaye.
- Dates ke liye purane 'DATETIME' (3.33ms precision) ke bajaye modern **'DATETIME2'** + 'SYSUTCDATETIME()' lagao jo zyada accurate aur compact hai.
- Agar Hindi/Unicode names ya emojis aa sakte hain toh **'NVARCHAR(100)'**, aur agar sirf fixed ASCII status/codes ('Completed', 'IN') hon toh **'VARCHAR(20)'** half storage leta hai.

2. 5 Essential SQL Constraints:
- **PRIMARY KEY ('IDENTITY(1,1)'):** Har row ki unique pehchan hoti hai, NULL allowed nahi hota, aur SQL Server is par by default ek **Clustered Index** bana deta hai.
- **FOREIGN KEY ('REFERENCES'):** Orders table me koi aisa 'CustomerId' insert hi nahi ho payega jo Customers table me exist nahi karta (Orphan rows blocked!). **Important Interview Point:** SQL Server Primary Key aur Unique par automatic index banata hai, lekin **Foreign Key par automatic index NAHI banata** — isliye JOIN aur DELETE speed ke liye FK column par Non-Clustered Index khud banana padta hai!
- **UNIQUE:** Duplicate Emails block karta hai. Note: SQL Server me UNIQUE column me poore table me sirf **EK NULL** allowed hota hai (jabki ANSI standard multiple NULLs allow karta hai — isliye multiple NULLs allow karne ke liye Filtered Unique Index 'WHERE Email IS NOT NULL' lagate hain!).
- **CHECK & DEFAULT:** 'CHECK (TotalAmount >= 0)' negative order bills database level par hi rok deta hai, aur 'DEFAULT SYSUTCDATETIME()' bina value bheje UTC date bhar deta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Strong relational schema design starts with choosing accurate SQL Server data types and enforcing invariants directly through constraints rather than relying solely on application code.

For primary identifiers, I use INT or BIGINT IDENTITY columns with PRIMARY KEY constraints, which enforce uniqueness, disallow NULLs, and establish the table's Clustered Index by default. For relationships, FOREIGN KEY constraints guarantee referential integrity so child records cannot become orphans, and I manually create Non-Clustered Indexes on foreign key columns because SQL Server does not automatically index them.

For business validation at the storage layer, I pair UNIQUE constraints (noting SQL Server's single-NULL rule, or filtered unique indexes 'WHERE Col IS NOT NULL' when multiple NULLs are valid) with CHECK constraints for value ranges and enums, and DEFAULT constraints using SYSUTCDATETIME() for audit timestamps. For exact money values I strictly choose DECIMAL(12,2) over FLOAT, use DATETIME2 over legacy DATETIME, and reserve NVARCHAR for multilingual Unicode strings while keeping fixed codes as VARCHAR. Wrapping creation scripts in idempotent 'IF DB_ID(...) IS NULL' and 'IF OBJECT_ID(...) IS NOT NULL' guards makes environment setup cleanly repeatable across dev and CI pipelines."`,
    codeExample: `-- Complete Runnable SSMS Script: Creates PracticeShopDB + All Practice Tables & Data
IF DB_ID('PracticeShopDB') IS NULL
    CREATE DATABASE PracticeShopDB;
GO
USE PracticeShopDB;
GO

IF OBJECT_ID('dbo.Orders', 'U') IS NOT NULL DROP TABLE dbo.Orders;
IF OBJECT_ID('dbo.WarrantyClaims', 'U') IS NOT NULL DROP TABLE dbo.WarrantyClaims;
IF OBJECT_ID('dbo.Inventory', 'U') IS NOT NULL DROP TABLE dbo.Inventory;
IF OBJECT_ID('dbo.Employees', 'U') IS NOT NULL DROP TABLE dbo.Employees;
IF OBJECT_ID('dbo.Customers', 'U') IS NOT NULL DROP TABLE dbo.Customers;
GO

CREATE TABLE dbo.Customers (
    CustomerId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Customers PRIMARY KEY CLUSTERED,
    FullName   NVARCHAR(100) NOT NULL,
    Email      NVARCHAR(150) NOT NULL CONSTRAINT UQ_Customers_Email UNIQUE,
    City       NVARCHAR(60)  NOT NULL,
    CreatedAt  DATETIME2     NOT NULL CONSTRAINT DF_Customers_Created DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.Employees (
    EmpId     INT NOT NULL CONSTRAINT PK_Employees PRIMARY KEY,
    FullName  NVARCHAR(80) NOT NULL,
    RoleTitle NVARCHAR(50) NOT NULL,
    Salary    DECIMAL(12,2) NOT NULL CONSTRAINT CHK_Emp_Salary CHECK (Salary > 0),
    ManagerId INT NULL CONSTRAINT FK_Employees_Manager REFERENCES dbo.Employees(EmpId)
);

CREATE TABLE dbo.Orders (
    OrderId     INT IDENTITY(1001,1) NOT NULL CONSTRAINT PK_Orders PRIMARY KEY CLUSTERED,
    CustomerId  INT NOT NULL CONSTRAINT FK_Orders_Customer REFERENCES dbo.Customers(CustomerId),
    TotalAmount DECIMAL(12,2) NOT NULL CONSTRAINT CHK_Orders_Total CHECK (TotalAmount >= 0),
    Status      VARCHAR(20)   NOT NULL CONSTRAINT CHK_Orders_Status CHECK (Status IN ('Pending','Completed','Cancelled')),
    OrderDate   DATETIME2     NOT NULL CONSTRAINT DF_Orders_Date DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.Inventory (
    ProductId    INT NOT NULL CONSTRAINT PK_Inventory PRIMARY KEY,
    ProductName  NVARCHAR(100) NOT NULL,
    AvailableQty INT NOT NULL CONSTRAINT CHK_Inventory_Qty CHECK (AvailableQty >= 0)
);

CREATE TABLE dbo.WarrantyClaims (
    ClaimId     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Claims PRIMARY KEY,
    DealerId    INT NOT NULL,
    Status      VARCHAR(20) NOT NULL,
    SubmittedAt DATETIME2 NOT NULL
);

-- Input Sample Seed Data:
INSERT INTO dbo.Customers (FullName, Email, City) VALUES
(N'Rohit Rawat', N'rohit@demo.in', N'Noida'),
(N'Ananya Verma', N'ananya@demo.in', N'Bengaluru'),
(N'Kabir Mehta', N'kabir@demo.in', N'Pune'); -- 0 Orders customer for LEFT JOIN testing

INSERT INTO dbo.Employees (EmpId, FullName, RoleTitle, Salary, ManagerId) VALUES
(1, N'Vikram', N'VP Engineering', 250000, NULL),
(2, N'Rohit',  N'Tech Lead',      180000, 1),
(3, N'Priya',  N'Senior Dev',     180000, 1),
(4, N'Aman',   N'SDE-1',          110000, 2);

INSERT INTO dbo.Orders (CustomerId, TotalAmount, Status, OrderDate) VALUES
(1, 2400.00, 'Completed', '2026-11-01'),
(1, 3100.00, 'Completed', '2026-11-15'),
(1,  900.00, 'Pending',   '2026-11-20'),
(2, 5200.00, 'Completed', '2026-11-18');

INSERT INTO dbo.Inventory VALUES (101, N'Mechanical Keyboard', 10);
INSERT INTO dbo.WarrantyClaims (DealerId, Status, SubmittedAt) VALUES
(10, 'Open', '2026-11-01'), (10, 'Approved', '2026-11-22'), (20, 'Pending', '2026-11-19');

-- Verify Output Counts:
SELECT
    (SELECT COUNT(*) FROM dbo.Customers) AS Customers,
    (SELECT COUNT(*) FROM dbo.Orders)    AS Orders,
    (SELECT COUNT(*) FROM dbo.Employees) AS Employees;
-- Output: Customers = 3 | Orders = 4 | Employees = 4`,
    diagramImage: 'images/sql-01-schema-constraints.svg',
    diagramCaption:
      'Relational 1:N schema setup for PracticeShopDB illustrating PK, FK, UNIQUE, CHECK, and DEFAULT constraints.',
    tags: ['SQL Server', 'CREATE DATABASE', 'Constraints', 'Foreign Key', 'Schema'],
    updatedAt: '2026-11-28',
    createdAt: 1764206000000,
  },
  {
    id: 'blog-sql-02-execution-groupby',
    title: '02. SQL Execution Order, WHERE vs HAVING, GROUP BY & Aggregates',
    course: 'SQL',
    level: 'Beginner',
    status: 'Published',
    summary:
      'SQL engine kis hidden order me FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY chalata hai, WHERE vs HAVING difference, aur COUNT(*) vs COUNT(col).',
    theoryDefinition:
      'SQL statements are evaluated in a logical processing order distinct from their written lexical order: (1) FROM and JOINs assemble working sets, (2) WHERE filters individual rows before grouping, (3) GROUP BY buckets rows by grouping keys, (4) HAVING filters aggregated groups, (5) SELECT evaluates expressions, window functions, and column aliases, and (6) ORDER BY with TOP/OFFSET sorts and slices final output. Because SELECT executes after WHERE, column aliases defined in SELECT cannot be referenced in WHERE.',
    hinglishContent: `Interviews me SQL basics check karne ka sabse famous question hai: "Hum SELECT pehle likhte hain, par SQL Server andar se kis order me query run karta hai — aur WHERE vs HAVING me kya difference hai?"

Diagram ke left aur right panels ko compare karke poora logic samjhein:

1. Logical Query Execution Order (Step 1 se Step 6):
- **Step 1 — FROM & JOIN:** Pehle SQL Server tables join karke working rows ready karta hai.
- **Step 2 — WHERE (Row-Level Filter):** Grouping aur calculation se PEHLE hi un rows ko hata deta hai jo match nahi karti. Isliye yahan row-level conditions ('Status = ''Completed''') dalne se GROUP BY par load kam padta hai! **Trap:** Kyunki 'SELECT' abhi Step 5 me chalega, isliye SELECT ke andar banaya alias (jaise 'TotalSpent') aap 'WHERE' me use nahi kar sakte!
- **Step 3 — GROUP BY:** Bachi hui rows ko groups me ikatha karta hai (jaise har CustomerId ka ek bucket). Rule: SELECT me har non-aggregate column GROUP BY me hona compulsory hai!
- **Step 4 — HAVING (Group Aggregate Filter):** Grouping ho jaane ke baad aggregate conditions filter karta hai — jaise ''HAVING SUM(TotalAmount) > 5000''.
- **Step 5 & 6 — SELECT -> DISTINCT -> ORDER BY -> TOP/OFFSET:** Yahan final columns + aliases compute hote hain, isliye sirf **ORDER BY** hi column aliases use kar sakta hai!

2. 'COUNT(*)' vs 'COUNT(Column)' & 'SUM' NULL Behavior:
- 'COUNT(*)' har row ginta hai chahe usme NULL values hon; 'COUNT(ManagerId)' NULL rows ko **skip** karta hai!
- 'AVG()' bhi NULL ko ignore karta hai (isliye 10, NULL, 20 ka AVG 15 hoga, 10 nahi!), aur empty group me 'SUM()' 0 ki jagah NULL deta hai — safe API output ke liye 'COALESCE(SUM(col), 0)' lagayein.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Although we write SELECT first in SQL syntax, SQL Server evaluates a query in a strict logical order: FROM and JOIN first, followed by WHERE, then GROUP BY, then HAVING, then SELECT (including window functions and aliases), and finally ORDER BY with TOP or OFFSET-FETCH.

This explains two classic SQL rules immediately. First, you cannot reference a SELECT column alias inside a WHERE clause because WHERE runs at step two before SELECT evaluates expressions at step five — only ORDER BY (running last) can reference SELECT aliases cleanly. Second, it clarifies WHERE versus HAVING: WHERE filters raw rows before aggregation, making queries faster by shrinking the input set early, whereas HAVING filters aggregated buckets after GROUP BY (for example, keeping customers whose SUM(TotalAmount) exceeds 5000). Putting a plain row filter inside HAVING hurts performance unnecessarily unless it requires an aggregate.

Regarding aggregate edge cases: COUNT(*) counts all rows including NULLs, whereas COUNT(column) ignores NULL values, and SUM/AVG ignore NULLs cleanly (returning NULL on empty groups unless wrapped in COALESCE(..., 0)). Remember also that every non-aggregated expression in SELECT must appear in GROUP BY, and sorting results cleanly requires placing expressions or aliases inside the final ORDER BY clause — which is also where TOP and OFFSET-FETCH execute."`,
    codeExample: `-- Test Script (Uses PracticeShopDB from Lesson 01 — safe standalone test table included!)
IF DB_ID('PracticeShopDB') IS NULL CREATE DATABASE PracticeShopDB;
GO
USE PracticeShopDB;
GO

-- Input: Find Customers whose Completed orders total >= 5000
-- Step 1 (FROM) -> Step 2 (WHERE Completed) -> Step 3 (GROUP BY) -> Step 4 (HAVING SUM >= 5000) -> Step 5/6
SELECT
    c.CustomerId,
    c.FullName,
    COUNT(*)                     AS OrderCount,
    COALESCE(SUM(o.TotalAmount), 0) AS TotalSpent
FROM dbo.Customers c
INNER JOIN dbo.Orders o ON o.CustomerId = c.CustomerId
WHERE o.Status = 'Completed'         -- Row filter BEFORE grouping
GROUP BY c.CustomerId, c.FullName
HAVING SUM(o.TotalAmount) >= 5000.00 -- Group filter AFTER grouping
ORDER BY TotalSpent DESC;            -- SELECT alias works here!

-- Input Rows Checked: Customer 1 Completed (2400 + 3100 = 5500), Customer 2 Completed (5200)
-- Output:
-- CustomerId | FullName     | OrderCount | TotalSpent
-- 1          | Rohit Rawat  | 2          | 5500.00
-- 2          | Ananya Verma | 1          | 5200.00`,
    diagramImage: 'images/sql-02-query-order.svg',
    diagramCaption:
      'Lexical SQL syntax vs actual logical execution order (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY).',
    tags: ['SQL Server', 'Execution Order', 'WHERE vs HAVING', 'GROUP BY', 'Aggregates'],
    updatedAt: '2026-11-28',
    createdAt: 1764205900000,
  },
  {
    id: 'blog-sql-1',
    title: '03. SQL Joins Deep Dive (INNER, LEFT, FULL, CROSS & Self Join)',
    course: 'SQL',
    level: 'Beginner',
    status: 'Published',
    summary:
      'INNER vs LEFT vs FULL OUTER vs CROSS vs Self Join (Manager hierarchy), aur LEFT JOIN me WHERE vs ON filter trap jo silent data loss karta hai.',
    theoryDefinition:
      'SQL Joins combine columns from multiple relations based on predicates. INNER JOIN retains only matching key pairs; LEFT OUTER JOIN preserves every left-table row filling unmatched right attributes with NULL; FULL OUTER JOIN retains unmatched rows from both sides; CROSS JOIN produces a Cartesian product; and Self Join links a table to itself (e.g., Employees referencing ManagerId). Crucially, filtering right-table columns inside WHERE instead of ON eliminates NULL-extended rows and silently turns a LEFT JOIN into an INNER JOIN.',
    hinglishContent: `Real enterprise reports me data ek table me nahi hota — Customers, Orders, OrderItems, aur Employees ko SQL Joins se jodna padta hai. Lekin 70% candidates ek subtle **LEFT JOIN WHERE trap** par interview fail kar dete hain!

Diagram ke Venn visuals aur neeche ke comparison trap ko step-by-step dekhein:

1. 5 Join Types Quick Breakdown:
- **INNER JOIN:** Sirf wahi customers dikhengi jinhone kam se kam 1 order diya hai (matching intersection). Kabir Mehta (0 orders) gayab ho jayega!
- **LEFT JOIN:** Left table ('Customers') ki **saari rows** aayengi! Agar Kabir ka koi order nahi hai toh 'OrderId' aur 'TotalAmount' columns me **NULL** dikhega — isiliye '"Find customers who NEVER placed an order"' ke liye 'LEFT JOIN Orders o ... WHERE o.OrderId IS NULL' lagate hain!
- **FULL OUTER JOIN:** Dono tables ki saari rows rakhta hai (mismatch hone par dono taraf NULL). Reconciliation reports me kaam aata hai.
- **CROSS JOIN:** Har row ko dusri table ki har row se multiply karta hai ('3 x 4 = 12' size matrix — bina 'ON' condition).
- **SELF JOIN:** Ek hi table ko khud se join karna! Jaise 'Employees e LEFT JOIN Employees m ON e.ManagerId = m.EmpId' taaki har employee ke saamne uske Manager ka naam aa jaye!

2. Most Famous Trap — Filter in 'ON' vs 'WHERE':
Agar aapko **SAARE customers** chahiye saath me sirf ''Completed'' orders ka count:
- Agar aapne 'WHERE o.Status = 'Completed'' likh diya, toh jis customer ke 0 orders hain ('o.Status' = NULL), 'NULL = 'Completed'' FALSE ho jayega aur Kabir delete ho jayega (LEFT JOIN silently INNER ban gaya)!
- Sahi tarika: Right table ki condition hamesha **'ON o.CustomerId = c.CustomerId AND o.Status = 'Completed''** me likhein taaki 0-order customers preserve rahein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Choosing the right SQL JOIN ensures both correctness and query clarity across relational datasets. An INNER JOIN returns only rows whose keys match in both tables. A LEFT JOIN guarantees all rows from the left table appear in the result, padding unmatched right columns with NULLs — making it ideal both for optional totals (COUNT(o.OrderId) instead of COUNT(*), so NULLs count as 0 rather than 1) and for anti-joins finding records with no children ('WHERE o.OrderId IS NULL'). FULL OUTER JOIN combines unmatched rows from both tables for reconciliation, CROSS JOIN generates Cartesian combinations, and a Self Join queries hierarchical tables like employee-manager links.

A frequent bug in SQL interviews involves placing a right-table filter inside the WHERE clause of a LEFT JOIN. Because WHERE executes after the join, comparing a NULL right-column such as 'o.Status = 'Completed'' evaluates to UNKNOWN and removes every unmatched left row, turning the LEFT JOIN into an effective INNER JOIN. Filtering the right table safely inside the ON clause preserves unmatched left rows as intended — while pairing COALESCE(SUM(col), 0) guarantees clean zero totals instead of NULLs in client reports, and indexing foreign key columns keeps join execution fast under heavy traffic rather than falling back to costly table scans."`,
    codeExample: `USE PracticeShopDB;
GO

-- 1. Safe LEFT JOIN: Preserve Kabir (0 Completed orders) using filter in ON + COUNT(o.OrderId)
SELECT
    c.CustomerId,
    c.FullName,
    COUNT(o.OrderId)                AS CompletedOrders,
    COALESCE(SUM(o.TotalAmount), 0) AS TotalSpent
FROM dbo.Customers c
LEFT JOIN dbo.Orders o
  ON o.CustomerId = c.CustomerId
 AND o.Status = 'Completed'   -- Safe inside ON! (WHERE would drop Kabir!)
GROUP BY c.CustomerId, c.FullName
ORDER BY c.CustomerId;
-- Output:
-- 1 | Rohit Rawat  | 2 | 5500.00
-- 2 | Ananya Verma | 1 | 5200.00
-- 3 | Kabir Mehta  | 0 | 0.00

-- 2. SELF JOIN Input: Employees(EmpId, ManagerId) -> Employee with Manager Name
SELECT e.EmpId, e.FullName AS Employee, COALESCE(m.FullName, N'Top Boss') AS Manager
FROM dbo.Employees e
LEFT JOIN dbo.Employees m ON e.ManagerId = m.EmpId
ORDER BY e.EmpId;
-- Output: (1, Vikram -> Top Boss), (2, Rohit -> Vikram), (3, Priya -> Vikram), (4, Aman -> Rohit)`,
    diagramImage: 'images/sql-03-joins-venn.svg',
    diagramCaption:
      'Join types Venn comparison and the classic LEFT JOIN ON-clause vs WHERE-clause filtering trap.',
    tags: ['SQL Server', 'JOIN', 'LEFT JOIN', 'Self Join', 'NULL Trap'],
    updatedAt: '2026-11-28',
    createdAt: 1764200800000,
  },
  {
    id: 'blog-sql-04-subqueries',
    title: '04. Subqueries, NOT IN NULL Trap vs EXISTS & UNION vs UNION ALL',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Non-correlated vs Correlated subqueries, NOT IN NULL bug se 0 rows aane ka kaaran, NOT EXISTS short-circuit speed, aur UNION vs UNION ALL sort overhead.',
    theoryDefinition:
      'Subqueries nest SELECT logic inside outer queries as scalar values, derived tables, or IN/EXISTS predicates. While IN and NOT IN evaluate value membership against a list, SQL Server three-valued logic (TRUE, FALSE, UNKNOWN) causes `x NOT IN (1, NULL)` to evaluate to UNKNOWN and return zero rows whenever any NULL exists in the subquery. EXISTS/NOT EXISTS implement null-safe semi-joins that short-circuit on the first match. For combining result sets vertically, UNION ALL appends rows with zero sort cost, whereas UNION runs an extra DISTINCT sort.',
    hinglishContent: `Agar aapne kisi table ke missing records dhoondhne ke liye ' + "'WHERE Id NOT IN (SELECT ...)'" + ' likha hai, toh ek single NULL value aapki poori report ko silently empty (0 rows) kar sakti hai!

Diagram ke dono halves ko step-by-step samjhein:

1. Scalar vs Correlated Subquery:
- **Independent Subquery:** Pehle sirf 1 baar inner query chalti hai (jaise 'WHERE Salary > (SELECT AVG(Salary) FROM dbo.Employees)').
- **Correlated Subquery:** Outer query ki har row ke liye inner query outer column ('e.ManagerId') refer karti hai. Agar outer me 10,000 rows hon toh naive correlated scalar subquery slow ho sakti hai — isse JOIN ya Window Function me rewrite karna better rehta hai.

2. 'NOT IN' NULL Bug vs 'NOT EXISTS':
SQL me three-valued logic chalta hai ('TRUE', 'FALSE', 'UNKNOWN'). Jab aap likhte ho 'CustomerId NOT IN (SELECT ManagerId FROM Employees)' aur Employees table me CEO Vikram ka 'ManagerId' **NULL** hai, toh SQL isko check karta hai: '1 <> 1 AND 1 <> 2 AND 1 <> NULL'. Kyunki kisi bhi cheez ko NULL se compare karne par **'UNKNOWN'** aata hai, poora 'WHERE' condition FAIL ho jata hai aur **ZERO rows return hoti hain!**
**Golden Rule:** Existence / missing check ke liye hamesha **'EXISTS' / 'NOT EXISTS'** lagayein — yeh NULL values se bilkul unaffected rehta hai aur pehla match milte hi short-circuit karke ruk jata hai ('Left Semi Join')!

3. 'UNION' vs 'UNION ALL' & 'EXCEPT'/'INTERSECT':
- **'UNION':** Dono queries ke rows jod kar **DISTINCT Sort** chalata hai duplicates hatane ke liye (CPU/Memory cost!).
- **'UNION ALL':** Bina sort kiye seedha append kar deta hai — agar datasets disjoint hain toh hamesha **'UNION ALL'** use karo! **'EXCEPT'** A minus B aur **'INTERSECT'** common rows deta hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Subqueries and set operators let us compose multi-step filtering and combine datasets cleanly, provided we respect NULL semantics and sorting overhead.

A critical correctness pitfall in T-SQL is using NOT IN against a nullable subquery column. Because SQL uses three-valued logic (TRUE, FALSE, UNKNOWN), 'x NOT IN (1, NULL)' expands to 'x <> 1 AND x <> NULL', which always evaluates to UNKNOWN and returns an empty result set silently. By contrast, EXISTS and NOT EXISTS evaluate purely on row presence, handle NULLs safely, and allow SQL Server's optimizer to perform fast Left Semi-Join or Anti-Semi-Join short-circuiting as soon as a single matching row is found.

Similarly, when stacking query results vertically with matching column counts and compatible types, UNION deduplicates combined rows by adding an expensive Sort or Hash Match operator, whereas UNION ALL concatenates results directly in O(N) without sorting. I default to UNION ALL whenever duplicates are impossible or acceptable, and use INTERSECT or EXCEPT for clean set comparisons. For correlated subqueries that aggregate per outer row, I inspect the execution plan and rewrite them as JOINs, CROSS APPLY / OUTER APPLY operators, or window functions whenever row-by-row lookups hurt scalability on high-volume production tables during heavy enterprise reporting and analytics workloads inside multi-tenant relational databases."`,
    codeExample: `USE PracticeShopDB;
GO

-- Input 1: Classic NOT IN NULL Trap vs Safe NOT EXISTS
-- Employees table has ManagerId = 1, 2, NULL (Vikram has NULL ManagerId!)
SELECT EmpId, FullName
FROM dbo.Employees
WHERE EmpId NOT IN (SELECT ManagerId FROM dbo.Employees);
-- Output: (0 rows!) <-- Silent BUG because ManagerId list contains NULL!

-- Safe Fix using NOT EXISTS (Finds leaf employees who manage nobody):
SELECT e.EmpId, e.FullName
FROM dbo.Employees e
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.Employees sub WHERE sub.ManagerId = e.EmpId
)
ORDER BY e.EmpId;
-- Output: (3, Priya), (4, Aman)

-- Input 2: UNION ALL vs UNION (No unnecessary sort on disjoint sets)
SELECT CustomerId AS EntityId, FullName, 'Customer' AS Source FROM dbo.Customers
UNION ALL
SELECT EmpId      AS EntityId, FullName, 'Employee' AS Source FROM dbo.Employees;
-- Output: 7 combined rows (3 Customers + 4 Employees, zero duplicate sort cost!)`,
    diagramImage: 'images/sql-04-subqueries-exists.svg',
    diagramCaption:
      'Three-valued NULL trap in NOT IN vs null-safe short-circuiting NOT EXISTS, and UNION vs UNION ALL sort overhead.',
    tags: ['SQL Server', 'Subqueries', 'NOT IN vs NOT EXISTS', 'UNION ALL', 'EXCEPT'],
    updatedAt: '2026-11-28',
    createdAt: 1764205800000,
  },
  {
    id: 'blog-sql-2',
    title: '05. CTEs, Recursive CTE & Window Functions (ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD)',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'ROW_NUMBER vs RANK vs DENSE_RANK tie handling (Nth Highest Salary), LAG/LEAD trend analysis, running SUM totals, aur Recursive Org Chart CTE.',
    theoryDefinition:
      'A Common Table Expression (CTE) defines a temporary named result set within a single statement, making multi-stage transformations readable and enabling Recursive CTEs for tree/org hierarchies. Window functions compute rankings (ROW_NUMBER, RANK, DENSE_RANK), offsets (LAG, LEAD), and running aggregates (SUM OVER) across PARTITION BY windows without collapsing individual rows like GROUP BY.',
    hinglishContent: `SQL interview ka #1 coding question: **"Find the 2nd Highest Salary per department / remove duplicate rows keeping latest record!"** Yeh sab **CTE + Window Functions** se 6 clean lines me solve hota hai!

Diagram ke teeno cards ko sample numbers '[100, 100, 80, 60]' par trace karein:

1. 'ROW_NUMBER' vs 'RANK' vs 'DENSE_RANK' (Tie Handling!):
- **'ROW_NUMBER()':** Tie hone par bhi hamesha unique numbers **1, 2, 3, 4** deta hai -> Duplicate rows delete karne ya "har dealer ka sirf 1 latest claim ('WHERE rn = 1')" nikalne ke liye best!
- **'RANK()':** Same values ko same rank deta hai, par agle rank par **gap** chhod deta hai: **1, 1, 3, 4** (2 skip ho gaya!).
- **'DENSE_RANK()':** Same values ko same rank aur **zero gap**: **1, 1, 2, 3**! Isliye '"2nd Highest Salary (even with ties)"' ke liye hamesha **'DENSE_RANK() = 2'** lagate hain! (Rohit aur Priya dono 180k par rank 1 honge, toh 110k wale Aman ko exact rank 2 milega!).

2. Window Functions Inside 'WHERE' Kyun Nahi Chalte?
Step 2 ('WHERE') Window Function Step 5 ('SELECT') se pehle run hota hai! Isliye 'WHERE ROW_NUMBER() ... = 1' error deta hai — hum window calculation ko ek **CTE ('WITH Ranked AS (...)')** me wrap karke bahar 'WHERE rn = 1' filter lagate hain!

3. Analytics ('LAG', 'LEAD', Running 'SUM') & Recursive CTE:
'LAG(TotalAmount) OVER (PARTITION BY CustomerId ORDER BY OrderDate)' bina expensive Self-Join ke pichle order ka amount compare kar leta hai! Aur 'WITH OrgTree AS (Anchor UNION ALL Recursive JOIN)' se unlimited-depth Employee-Manager org charts nikalte hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Window functions and CTEs solve ranking, deduplication, and running trend analytics cleanly without collapsing rows like GROUP BY.

Because window functions execute during SELECT after WHERE has already evaluated, you cannot filter directly on ROW_NUMBER() or DENSE_RANK() inside WHERE; wrapping them in a CTE makes outer filtering clean and readable. Choosing between the three ranking functions depends entirely on tie semantics: given ties like [250k, 180k, 180k, 110k], ROW_NUMBER assigns unique sequential values (1, 2, 3, 4) — ideal for strict deduplication or taking exactly one latest row per partition with 'rn = 1'. RANK preserves ties but skips numbers (1, 2, 2, 4), whereas DENSE_RANK leaves no gaps (1, 2, 2, 3), making DENSE_RANK the exact tool for Nth-highest salary queries.

For analytics, LAG and LEAD access prior or subsequent rows cleanly without costly self-joins, and 'SUM(col) OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' computes deterministic running totals efficiently (avoiding the default RANGE frame tie pitfall!). Also note that FIRST_VALUE and LAST_VALUE require careful window frame bounds so LAST_VALUE covers the entire partition rather than just the current row. Finally, Recursive CTEs pair an anchor query with a UNION ALL recursive member to traverse hierarchical trees such as manager-employee chains or multi-level category menus safely under SQL Server's MAXRECURSION guard, avoiding fragile cursor loops in reporting queries while keeping tree traversals fast, clean, deterministic, and easily readable in production."`,
    codeExample: `USE PracticeShopDB;
GO

-- Input 1: Latest WarrantyClaim per Dealer using CTE + ROW_NUMBER()
WITH RankedClaims AS (
    SELECT ClaimId, DealerId, Status, SubmittedAt,
           ROW_NUMBER() OVER (PARTITION BY DealerId ORDER BY SubmittedAt DESC) AS rn
    FROM dbo.WarrantyClaims
)
SELECT ClaimId, DealerId, Status, SubmittedAt FROM RankedClaims WHERE rn = 1;
-- Output: Dealer 10 -> Claim 2 (Approved, 2026-11-22) | Dealer 20 -> Claim 3 (Pending, 2026-11-19)

-- Input 2: 2nd Highest Salary using DENSE_RANK() (Vikram=250k, Rohit=180k, Priya=180k, Aman=110k)
WITH SalaryRanks AS (
    SELECT EmpId, FullName, Salary,
           DENSE_RANK() OVER (ORDER BY Salary DESC) AS dr
    FROM dbo.Employees
)
SELECT EmpId, FullName, Salary FROM SalaryRanks WHERE dr = 2;
-- Output: Rohit (180000.00) & Priya (180000.00)  <-- Exact 2nd highest!

-- Input 3: Previous Order Comparison (LAG) + Recursive Org Hierarchy
SELECT OrderId, CustomerId, TotalAmount,
       LAG(TotalAmount) OVER (PARTITION BY CustomerId ORDER BY OrderDate) AS PrevOrderAmt
FROM dbo.Orders;
-- Output for Customer 1: (1001, 2400, NULL), (1002, 3100, 2400.00), (1003, 900, 3100.00)`,
    diagramImage: 'images/sql-05-cte-windows.svg',
    diagramCaption:
      'ROW_NUMBER vs RANK vs DENSE_RANK tie handling, LAG trend lookup, and CTE/Recursive CTE hierarchy patterns.',
    tags: ['CTE', 'Window Functions', 'ROW_NUMBER', 'DENSE_RANK', 'LAG', 'T-SQL'],
    updatedAt: '2026-11-28',
    createdAt: 1764200700000,
  },
];
