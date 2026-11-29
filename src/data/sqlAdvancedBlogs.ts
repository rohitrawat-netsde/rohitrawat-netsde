import type { BlogPost } from './blogsPortal';

export const SQL_ADVANCED_BLOGS: BlogPost[] = [
  {
    id: 'blog-sql-3-indexes',
    title: '06. SQL Architecture: Clustered vs Non-Clustered Index, B-Tree & Covering Index',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'SQL queries ko seconds se milliseconds me laane ke liye Clustered Index, Non-Clustered Index, Key Lookup penalty, aur Covering Index (INCLUDE) ka poora B-Tree + SSMS test script.',
    theoryDefinition:
      'A database index is a balanced B-Tree structure that speeds up data retrieval by reducing full table scans to logarithmic O(log N) seeks. In SQL Server, a Clustered Index sorts and stores the actual table data rows physically in its leaf pages, allowing only one Clustered Index per table. A Non-Clustered Index builds a separate B-Tree whose leaf pages contain only indexed key columns plus a row locator pointing back to the Clustered Index key (or heap RID), while a Covering Index uses the INCLUDE clause to embed extra columns in the leaf level and eliminate costly Key Lookups.',
    hinglishContent: `Agar aapki Orders table me 50 lakh rows hain aur bina index ke WHERE CustomerId = 1 chala diya, toh SQL Server ko poori table ki ek-ek page scan karni padegi (Table Scan) — isme seconds lagte hain aur disk I/O spike hota hai. Index ek book ke front index page jaisa hai jo seedha exact page number par jump karwata hai.

Upar diye gaye B-Tree diagram me dono index types ka farq crystal clear dikhta hai:

1. Clustered Index (Har Table me Sirf 1):
Clustered Index table ke actual data ko hi primary key order me sort karke store karta hai. Iske B-Tree ke leaf nodes me koi alag pointer nahi hota — leaf node khud poori data row hoti hai! Jaise dictionary words alphabetically sorted hote hain, waise hi Clustered Index ke rows physically sorted hote hain. Isi wajah se ek table me ek hi Clustered Index ho sakta hai (kyunki ek hi data ko do alag physical orders me sort nahi kar sakte).

2. Non-Clustered Index (Ek Table me Multiple):
Non-Clustered Index table ke bahar ek alag chhota B-Tree banata hai. Iske leaf level par sirf index wala column (jaise CustomerId ya OrderDate) aur saath me row dhoondhne ka pointer (Clustered Key ya RID) hota hai. Jab aap SELECT Status, TotalAmount FROM Orders WHERE CustomerId = 1 chalate ho aur index sirf CustomerId par ho, toh pehle Non-Clustered Index se CustomerId milta hai, phir Status aur TotalAmount lene ke liye SQL Server har row ke liye Clustered Index par jump karta hai. Is extra jump ko **Key Lookup** kehte hain! Agar 5,000 rows match hui toh 5,000 Key Lookups query ko phir se slow kar dete hain.

3. Covering Index (INCLUDE Clause Magic) & Filtered Indexes:
Key Lookup ko 0 karne ke liye hum Covering Index banate hain: CREATE NONCLUSTERED INDEX IX_Orders_CustomerId ON Orders(CustomerId, OrderDate DESC) INCLUDE (Status, TotalAmount). Ab leaf pages me CustomerId ke saath Status aur TotalAmount bhi stored hain, toh SQL Server bina table ko touch kiye 100% answer Non-Clustered Index se hi de deta hai! Filtered Index ('WHERE Status = 'Pending'') index size ko aur chhota rakh sakta hai. Yehi reason hai ki INSERT/UPDATE thoda heavy ho jata hai jab too many indexes ho, isliye sirf high-read query paths par selective Covering Indexes banate hain.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In SQL Server, indexes use balanced B-Tree structures so queries locate matching records via an Index Seek in O(log N) time instead of scanning millions of data pages.

A Clustered Index defines the physical sort order of the actual table data. Its leaf nodes contain the complete data rows themselves, which is why a table can have only one Clustered Index — typically created automatically on the Primary Key. It is especially effective for range queries like ORDER BY Id or BETWEEN dates because matching rows reside sequentially on adjacent 8KB data pages.

A Non-Clustered Index is a separate B-Tree stored independently from the main table data, and a single table can have many of them. Its leaf nodes contain only the indexed key columns along with a row locator pointing back to the Clustered Index key (or a physical RID on a heap table). When a query filters by a non-clustered column but selects additional unindexed columns in the SELECT list, the query optimizer performs a Key Lookup against the Clustered Index for every matched row. At scale, thousands of random Key Lookups degrade performance severely.

To eliminate Key Lookups, I design a Covering Index using the INCLUDE keyword. Search/sort columns stay in the index key for seeking, while frequently selected non-filter columns are stored at the leaf level via INCLUDE. Finally, because every extra index adds write overhead during INSERT, UPDATE, and DELETE, I inspect execution plans and missing-index DMVs rather than over-indexing."`,
    codeExample: `USE PracticeShopDB;
GO

-- Input 1: Inspect existing indexes & replace cleanly for testing
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Orders_Customer_Basic' AND object_id = OBJECT_ID('dbo.Orders'))
    DROP INDEX IX_Orders_Customer_Basic ON dbo.Orders;
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Orders_Customer_Cover' AND object_id = OBJECT_ID('dbo.Orders'))
    DROP INDEX IX_Orders_Customer_Cover ON dbo.Orders;
GO

-- Basic Non-Clustered Index (Triggers Key Lookup when fetching Status & TotalAmount)
CREATE NONCLUSTERED INDEX IX_Orders_Customer_Basic ON dbo.Orders (CustomerId);

-- Optimal Covering Index (Zero Key Lookups via INCLUDE leaf columns!)
CREATE NONCLUSTERED INDEX IX_Orders_Customer_Cover
ON dbo.Orders (CustomerId, OrderDate DESC)
INCLUDE (Status, TotalAmount);
GO

SET STATISTICS IO ON;
-- Input Query: Fetch latest orders for CustomerId = 1 (Index Seek only, 0 Key Lookups!)
SELECT OrderId, Status, TotalAmount, OrderDate
FROM dbo.Orders
WHERE CustomerId = 1
  AND OrderDate >= '2026-11-01'
ORDER BY OrderDate DESC;
SET STATISTICS IO OFF;
-- Output Rows: Order 1003 (Pending, 900), Order 1002 (Completed, 3100), Order 1001 (Completed, 2400)
-- Messages Tab Output: logical reads ~2 pages (Pure Index Seek!)`,
    diagramImage: 'images/sql-clustered-nonclustered-index.jpg',
    diagramCaption:
      'Clustered Index stores sorted data rows in leaf nodes; Non-Clustered Index uses pointers (Key Lookup) unless covered via INCLUDE columns.',
    tags: ['SQL Server', 'Clustered Index', 'Non-Clustered Index', 'Covering Index', 'B-Tree'],
    updatedAt: '2026-11-28',
    createdAt: 1764202800000,
  },
  {
    id: 'blog-sql-4-acid',
    title: '07. SQL Transactions: ACID Properties, Locks & 4 Isolation Levels Deep Dive',
    course: 'SQL',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Banking aur inventory systems me race conditions & data corruption rokne ke liye ACID properties, UPDLOCK, Dirty/Phantom Reads aur 4 Isolation Levels + SSMS test script.',
    theoryDefinition:
      'A database transaction groups multiple SQL operations into an atomic logical unit governed by ACID guarantees: Atomicity (all succeed or all roll back), Consistency (constraints and invariants remain valid), Isolation (concurrent transactions do not corrupt each other), and Durability (committed changes survive crashes via transaction logs). SQL isolation levels — Read Uncommitted, Read Committed, Repeatable Read, and Serializable — trade concurrency throughput against read anomalies such as dirty reads, non-repeatable reads, and phantom reads.',
    hinglishContent: `Socho ek inventory order ya bank transfer ho raha hai: Product 101 ke 10 units stock me hain aur 2 users ek saath kharidte hain. Agar debit hone ke baad server crash ho gaya ya concurrency lock sahi nahi laga, toh negative stock ya lost update ho jayega! Is problem ko solve karne ke liye hum Transactions aur ACID rules use karte hain.

Diagram ke top aur bottom sections ko step-by-step samjhein:

1. ACID Properties kya hoti hain?
- **Atomicity (All or Nothing):** Ya toh transaction ke saare queries COMMIT honge, ya koi ek fail hote hi poora transaction ROLLBACK ho jayega. Aadha-adhura kaam kabhi save nahi hoga.
- **Consistency:** Transaction ke pehle aur baad database saare rules (Foreign Keys, CHECK constraints, unique keys, valid totals) satisfy karega.
- **Isolation:** Jab 100 users ek saath transactions chalayein, toh ek ka adhura badlaav dusre ko galat tarike se dikhai na de.
- **Durability:** Ek baar COMMIT success ho gaya toh chahe power cut ya crash ho jaye, Write-Ahead Transaction Log (WAL) ki wajah se data disk par permanently safe rahega.

2. 3 Concurrency Anomalies & 4 Isolation Levels:
- **Dirty Read:** Ek transaction uncommitted row padh le aur baad me wo transaction rollback ho jaye (READ UNCOMMITTED ya WITH (NOLOCK) financials me kabhi mat lagao!).
- **Non-Repeatable Read:** Same transaction ke andar ek row do baar SELECT ki aur beech me kisi dusre user ne use UPDATE/COMMIT kar diya, toh dono baar alag values mili.
- **Phantom Read:** Same WHERE condition do baar chalayi aur beech me kisi ne nayi matching row INSERT kar di, toh dusri baar extra "phantom" rows dikh gayi.

SQL ke 4 isolation levels yeh tradeoff handle karte hain:
- **READ UNCOMMITTED:** Fast par Dirty + Non-Repeatable + Phantom teeno possible.
- **READ COMMITTED (SQL Server default):** Dirty Read block karta hai; Non-Repeatable aur Phantom possible.
- **REPEATABLE READ:** Read rows par end tak shared lock rakhta hai (Dirty + Non-Repeatable blocked; Phantom possible).
- **SERIALIZABLE:** Range locks lagata hai — zero anomalies par higher deadlock risk! Inventory debit me 'WITH (UPDLOCK)' aur 'SET XACT_ABORT ON' use karna production best practice hai.`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"In relational databases like SQL Server, a transaction groups multiple dependent writes into one logical unit protected by ACID guarantees. Atomicity ensures an all-or-nothing execution via BEGIN TRANSACTION, COMMIT, and ROLLBACK inside TRY/CATCH (paired with 'SET XACT_ABORT ON' so severe errors roll back automatically). Consistency enforces schema invariants such as foreign keys and check constraints across state transitions. Isolation separates concurrent transactions from seeing intermediate broken states. Durability guarantees that once COMMIT succeeds, the transaction log persists changes on disk even during power loss or restarts.

The SQL standard defines four isolation levels balancing correctness against concurrency throughput. Read Uncommitted allows reading uncommitted rows, risking dirty, non-repeatable, and phantom reads — essentially what NOLOCK hints do, so I avoid it in financial queries. Read Committed (SQL Server default) blocks dirty reads by reading committed data, though updates or inserts by other sessions can change subsequent reads.

Repeatable Read holds shared locks on read rows until commit, blocking dirty and non-repeatable reads while still allowing phantom inserts. Serializable adds key-range locks blocking all three anomalies at the cost of higher contention. In high-concurrency stock/wallet transactions, I combine TRY/CATCH transactions with 'WITH (UPDLOCK)' on reads before updates, or evaluate RCSI and optimistic 'ROWVERSION' concurrency."`,
    codeExample: `USE PracticeShopDB;
GO

SET XACT_ABORT ON;

-- Input: Purchase Qty = 2 of ProductId = 101 (Initial AvailableQty = 10)
DECLARE @BuyQty INT = 2;

BEGIN TRY
    SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
    BEGIN TRANSACTION;

    DECLARE @Stock INT;
    SELECT @Stock = AvailableQty
    FROM dbo.Inventory WITH (UPDLOCK)   -- Locks row for update, preventing race lost-updates!
    WHERE ProductId = 101;

    IF @Stock IS NULL OR @Stock < @BuyQty
        THROW 50001, 'Insufficient inventory for order.', 1;

    UPDATE dbo.Inventory
    SET AvailableQty = AvailableQty - @BuyQty
    WHERE ProductId = 101;

    INSERT INTO dbo.Orders (CustomerId, TotalAmount, Status)
    VALUES (1, 1500.00, 'Completed');

    COMMIT TRANSACTION;
    SELECT ProductId, AvailableQty FROM dbo.Inventory WHERE ProductId = 101;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
-- Output: ProductId = 101 | AvailableQty = 8 (10 - 2 committed atomically!)`,
    diagramImage: 'images/sql-acid-isolation-levels.svg',
    diagramCaption:
      'ACID guarantees paired with the 4 SQL isolation levels showing which read anomalies are blocked vs permitted at each tier.',
    tags: ['SQL Server', 'ACID', 'Transactions', 'Isolation Levels', 'UPDLOCK'],
    updatedAt: '2026-11-28',
    createdAt: 1764202700000,
  },
  {
    id: 'blog-sql-08-procs-views',
    title: '08. Stored Procedures, Functions (Scalar vs TVF), Views & Triggers',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Stored Procedures vs Functions (side effects & iTVF speed), Indexed Views (WITH SCHEMABINDING), aur Set-Based Triggers (INSERTED/DELETED tables) test script ke saath.',
    theoryDefinition:
      'SQL Server encapsulates reusable database logic in Stored Procedures, User-Defined Functions (Scalar vs Inline Table-Valued Functions), Views, and DML Triggers. Stored Procedures support transactions, TRY/CATCH, output parameters, and plan caching while preventing SQL injection when parameterized. Functions are read-only inside expressions; Inline TVFs outperform Scalar UDFs because the optimizer expands their query tree cleanly. Views encapsulate joins and column security (and can be indexed with SCHEMABINDING), while AFTER triggers access multi-row INSERTED and DELETED virtual tables.',
    hinglishContent: `Database interviews me Stored Procedures, Functions, Views, aur Triggers ke differences aur hidden performance traps regularly pooche jaate hain!

Diagram ke charo quadrants ko practical tradeoffs ke saath samjhein:

1. Stored Procedure vs User-Defined Function (UDF):
- **Stored Procedure ('usp_*'):** Transactions ('BEGIN TRAN'), 'TRY/CATCH', 'INSERT/UPDATE/DELETE', aur 'OUTPUT' parameters sab support karta hai! Execution plan cache hota hai aur parameterized calls SQL Injection se safe rehte hain. Ise 'SELECT' ke 'WHERE' me call nahi kar sakte — 'EXEC' se chalate hain.
- **Functions ('fn_*'):** Read-only hote hain (tables par 'INSERT/UPDATE/DELETE' ya 'TRY/CATCH' allowed nahi!). **Sabse Bada Trap:** Classic Scalar UDF ko 'SELECT dbo.fn_GetTotal(CustomerId) FROM Orders' me likhne par yeh **har row par RBAR (Row-By-Agonizing-Row)** run hota tha aur parallelism block karta tha (SQL Server 2019+ Scalar Inlining kuch cases fix karta hai). Iske bajaye hamesha **Inline Table-Valued Function (iTVF)** ('RETURNS TABLE AS RETURN (SELECT ...)') lagayein jo query planner me clean JOIN ki tarah merge ho jata hai!

2. Views & Indexed Views:
View ek saved 'SELECT' query hai jo complex joins hide karti hai aur sensitive columns (jaise 'Salary') chhupane (Row/Column Security) ke kaam aati hai. Agar View ke upar 'WITH SCHEMABINDING' lagakar ek 'UNIQUE CLUSTERED INDEX' bana dein toh View physical disk par **materialized** ho jata hai — heavy aggregations milliseconds me aate hain!

3. Triggers ('INSERTED' & 'DELETED' Magic Tables):
DML Trigger ('AFTER INSERT, UPDATE') automatic fire hota hai — jaise Price ya Stock change ka Audit Log likhna! **Golden Trigger Rule:** Trigger hamesha **ek baar per batch** chalta hai, per row nahi! Agar 50 rows ek saath UPDATE hui toh trigger 1 baar chalega aur 'INSERTED' table me 50 rows hongi — isliye kabhi 'DECLARE @id INT; SELECT @id = Id FROM INSERTED;' mat likho (sirf 1 row capture hogi!), hamesha set-based 'INSERT INTO Audit SELECT ... FROM INSERTED' likho!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"Stored Procedures, Functions, Views, and Triggers each solve different encapsulation problems in SQL Server, with distinct constraints and performance rules.

Stored Procedures execute via EXEC, support DML writes, full transactions with TRY/CATCH, OUTPUT parameters, and multiple result sets, and reuse cached execution plans cleanly. Functions, by contrast, cannot mutate permanent tables or manage transactions directly, and can be embedded inside SELECT queries. Whenever writing reusable row filters or calculations, I strongly prefer an Inline Table-Valued Function (iTVF) over a Scalar UDF or multi-statement TVF: an iTVF contains a single RETURN SELECT statement so the query optimizer inlines it cleanly and estimates cardinality accurately, avoiding row-by-row scalar bottlenecks.

Views simplify complex joins and enforce column-level access control without storing data; adding 'WITH SCHEMABINDING' and a Unique Clustered Index converts a view into a physically materialized Indexed View for rapid aggregations. Finally, DML Triggers inspect virtual INSERTED and DELETED tables to audit changes or enforce complex cross-table integrity rules. Because SQL Server fires triggers once per statement batch rather than once per row, triggers must always be written using set-based joins against INSERTED/DELETED rather than scalar variable assignments, and should include 'SET NOCOUNT ON' cleanly to avoid confusing client ORMs."`,
    codeExample: `USE PracticeShopDB;
GO

-- Clean existing test objects
IF OBJECT_ID('dbo.trg_Orders_Audit', 'TR') IS NOT NULL DROP TRIGGER dbo.trg_Orders_Audit;
IF OBJECT_ID('dbo.OrderAudit', 'U') IS NOT NULL DROP TABLE dbo.OrderAudit;
IF OBJECT_ID('dbo.usp_PlaceCustomerOrder', 'P') IS NOT NULL DROP PROCEDURE dbo.usp_PlaceCustomerOrder;
IF OBJECT_ID('dbo.fn_GetCustomerCompletedOrders', 'IF') IS NOT NULL DROP FUNCTION dbo.fn_GetCustomerCompletedOrders;
IF OBJECT_ID('dbo.vw_CustomerSummary', 'V') IS NOT NULL DROP VIEW dbo.vw_CustomerSummary;
GO

CREATE TABLE dbo.OrderAudit (AuditId INT IDENTITY(1,1) PRIMARY KEY, OrderId INT, NewStatus VARCHAR(20), LoggedAt DATETIME2 DEFAULT SYSUTCDATETIME());
GO

-- 1. Set-Based AFTER INSERT Trigger (Safe for multi-row inserts!)
CREATE TRIGGER dbo.trg_Orders_Audit ON dbo.Orders AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.OrderAudit (OrderId, NewStatus)
    SELECT i.OrderId, i.Status FROM inserted i;
END;
GO

-- 2. Inline Table-Valued Function (iTVF - fast optimizer inlining)
CREATE FUNCTION dbo.fn_GetCustomerCompletedOrders (@CustomerId INT)
RETURNS TABLE AS RETURN (
    SELECT OrderId, TotalAmount, OrderDate
    FROM dbo.Orders WHERE CustomerId = @CustomerId AND Status = 'Completed'
);
GO

-- 3. Stored Procedure with OUTPUT Parameter
CREATE PROCEDURE dbo.usp_PlaceCustomerOrder
    @CustomerId INT, @Amount DECIMAL(12,2), @NewOrderId INT OUTPUT
AS BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.Orders (CustomerId, TotalAmount, Status) VALUES (@CustomerId, @Amount, 'Completed');
    SET @NewOrderId = SCOPE_IDENTITY();
END;
GO

-- 4. Input Test Execution: Insert via SP -> fires Trigger -> query iTVF
DECLARE @CreatedId INT;
EXEC dbo.usp_PlaceCustomerOrder @CustomerId = 2, @Amount = 1999.00, @NewOrderId = @CreatedId OUTPUT;
SELECT @CreatedId AS CreatedOrderId;
SELECT * FROM dbo.fn_GetCustomerCompletedOrders(2);
SELECT TOP 1 OrderId, NewStatus FROM dbo.OrderAudit ORDER BY AuditId DESC;
-- Output: CreatedOrderId = new id | iTVF returns Ananya's completed orders (5200 + 1999) | OrderAudit logged new OrderId!`,
    diagramImage: 'images/sql-08-procs-views-triggers.svg',
    diagramCaption:
      'Capabilities and optimization rules across Stored Procedures, Inline TVFs, Indexed Views, and Set-Based Triggers.',
    tags: ['SQL Server', 'Stored Procedure', 'Inline TVF', 'Views', 'Triggers'],
    updatedAt: '2026-11-28',
    createdAt: 1764205700000,
  },
  {
    id: 'blog-sql-09-pagination-temp',
    title: '09. Pagination (OFFSET-FETCH vs Keyset Seek) & Temp Tables (#Temp vs @TableVar)',
    course: 'SQL',
    level: 'Intermediate',
    status: 'Published',
    summary:
      'Million-row APIs me OFFSET-FETCH slow kyun hota hai, Keyset Seek pagination se O(log N) speed, aur #LocalTemp vs @TableVariable vs CTE ka exact decision guide.',
    theoryDefinition:
      'SQL Server supports pagination via OFFSET-FETCH (requires ORDER BY) and Keyset Seek pagination (filtering sequentially by last seen cursor key). While OFFSET-FETCH is intuitive for small page numbers, deep offsets force the engine to scan and discard all preceding rows; Keyset pagination performs a constant O(log N) Index Seek regardless of page depth. For staging intermediate data, #TempTables live in tempdb with full column statistics and index support, whereas @TableVariables lack column statistics (historically estimating 1 row) and survive transaction rollbacks.',
    hinglishContent: `Jab ek Admin portal table me 20 lakh orders hon aur user page #5,000 khole, toh 'OFFSET 100000 ROWS FETCH NEXT 20 ROWS ONLY' API ko 10x slow kar deta hai! Saath hi Stored Procedures me intermediate data rakhne ke liye '#Temp' vs '@TableVar' vs 'CTE' choose karna bhi interview favorite hai.

Diagram ke dono halves ko step-by-step samjhein:

1. 'OFFSET-FETCH' vs Keyset / Cursor Seek Pagination:
- **'OFFSET-FETCH':** Page 1–20 ke admin grids ke liye clean aur simple hai ('ORDER BY OrderId OFFSET (@Page-1)*@Size ROWS FETCH NEXT @Size ROWS ONLY'). Lekin Page #5000 par SQL Server ko pehle **saare 1,00,000 rows read aur discard** karne padte hain tab aage ki 20 rows deta hai! Plus agar beech me naya row insert ho jaye toh page shift hokar duplicate rows dikhti hain.
- **Keyset (Seek) Pagination:** Isme client last page ki aakhri ID ('@LastOrderId') bhejta hai aur hum likhte hain: **'WHERE OrderId > @LastOrderId ORDER BY OrderId'**! Chahe 1 crore-wa record ho, Clustered Index Seek se milliseconds me answer milta hai (Infinite Scroll aur high-scale APIs ke liye best!).

2. '#TempTable' vs '##Global' vs '@TableVariable' vs 'CTE':
- **'CTE' ('WITH ...'):** Sirf 1 single query ke liye syntax readability deta hai — koi disk materialization nahi hota, ek baar se zyada join karne par dubara execute hota hai!
- **'#LocalTempTable':** 'tempdb' me banta hai, is par **Indexes aur Statistics** dono bante hain! Jab 1,000+ rows ko baar-baar join karna ho toh **'#TempTable' hamesha fastest** rehta hai (aur scope end par clean ho jata hai).
- **'@TableVariable':** Chhote 10–100 rows ke liye theek hai; is par **column statistics nahi hote** (SQL Optimizer 1 row maan kar Nested Loops chunta hai jo bade data par freeze ho jata hai!). Ek special property: transaction 'ROLLBACK' hone par bhi '@TableVar' ka data rollback nahi hota (audit logging me kaam aata hai!).`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"For API pagination, SQL Server's OFFSET-FETCH syntax is convenient for small page depths and arbitrary page-number jumps, though it requires a deterministic ORDER BY. However, at large offsets like skipping 500,000 rows, the engine still reads and discards all skipped rows on every request, causing latency spikes and row drift when live inserts occur. For infinite scrolling or massive datasets, I switch to Keyset (Seek) Pagination ('WHERE Id > @LastSeenId ORDER BY Id' with TOP), which achieves constant O(log N) Index Seek performance regardless of page depth.

When caching intermediate results inside complex Stored Procedures, I evaluate CTEs, #TempTables, and @TableVariables carefully. A CTE is purely a syntactic inline expression scoped to a single statement; reusing it multiple times re-evaluates the underlying query unless materialized. A #LocalTempTable resides in tempdb with full histogram statistics and supports adding non-clustered indexes, making it my default choice for intermediate sets exceeding a few hundred rows. By contrast, @TableVariables historically lack statistics (causing poor 1-row cardinality estimates on large joins unless RECOMPILE or SQL 2019 deferred compilation helps) and do not roll back during transaction aborts, making them suitable mainly for tiny datasets or error audit tables."`,
    codeExample: `USE PracticeShopDB;
GO

-- Input 1: OFFSET-FETCH Pagination vs O(log N) Keyset Seek Pagination
DECLARE @PageNumber INT = 2, @PageSize INT = 2;

-- OFFSET-FETCH (Page 2, Size 2): skips first 2 rows
SELECT OrderId, CustomerId, TotalAmount
FROM dbo.Orders
ORDER BY OrderId ASC
OFFSET (@PageNumber - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
-- Output: Rows 3 & 4 (Orders after first 2)

-- Keyset Seek Pagination (Last seen OrderId = 1002 -> instant Index Seek!):
DECLARE @LastSeenOrderId INT = 1002;
SELECT TOP (2) OrderId, CustomerId, TotalAmount
FROM dbo.Orders
WHERE OrderId > @LastSeenOrderId
ORDER BY OrderId ASC;
-- Output: OrderId 1003, 1004 directly via Clustered Index Seek!

-- Input 2: #TempTable with Index vs @TableVariable Rollback Behavior
IF OBJECT_ID('tempdb..#HighOrders') IS NOT NULL DROP TABLE #HighOrders;
SELECT OrderId, CustomerId, TotalAmount INTO #HighOrders FROM dbo.Orders WHERE TotalAmount >= 2000;
CREATE INDEX IX_Temp_Cust ON #HighOrders(CustomerId);
SELECT COUNT(*) AS HighOrderTempCount FROM #HighOrders;
-- Output: HighOrderTempCount = 3`,
    diagramImage: 'images/sql-09-pagination-temp.svg',
    diagramCaption:
      'Deep OFFSET scan overhead vs O(log N) Keyset Seek pagination, plus #TempTable statistics vs @TableVariable & CTE tradeoffs.',
    tags: ['SQL Server', 'Pagination', 'OFFSET FETCH', 'Keyset Seek', 'Temp Tables'],
    updatedAt: '2026-11-28',
    createdAt: 1764205600000,
  },
  {
    id: 'blog-sql-10-tuning-sargable',
    title: '10. Execution Plans, SARGable Queries, Parameter Sniffing & Tuning',
    course: 'SQL',
    level: 'Advanced',
    status: 'Published',
    summary:
      'Slow SQL queries optimize karne ka complete toolkit: SARGable rewrites (YEAR/LIKE fixes), Implicit Conversion trap, Parameter Sniffing fixes, aur SET STATISTICS IO tuning.',
    theoryDefinition:
      'SQL Server query tuning focuses on achieving Index Seeks over Table/Index Scans, eliminating Key Lookups and tempdb spills, and ensuring accurate cardinality estimates. Writing SARGable (Search ARGument-able) predicates keeps indexed columns bare on one side of comparisons rather than wrapping them in functions like YEAR() or leading-wildcard LIKE patterns. Parameter Sniffing occurs when a stored procedure caches an execution plan tailored to atypical initial parameter cardinality, mitigated via OPTION (RECOMPILE), local variable masking, or OPTIMIZE FOR UNKNOWN.',
    hinglishContent: `Agar aapka backend endpoint 4 seconds le raha hai aur DBA kehta hai "SQL query slow hai", toh aap query ko 50ms me kaise laoge? Har senior .NET developer ko Execution Plan padhna aur **SARGable queries** likhna aana chahiye!

Diagram ke teeno panels ko real tuning checklist ki tarah yaad rakhein:

1. SARGable Queries Likho (Index Seek Enable Karne Ke Liye):
"SARGable" matlab Search Argument-able — yani 'WHERE' me indexed column **akela aur untouched** hona chahiye!
- **Galat (Non-SARGable):** 'WHERE YEAR(OrderDate) = 2026' ya 'WHERE Total * 1.18 > 1000' ya 'WHERE Email LIKE '%@gmail.com''. Jab aap indexed column par koi function ya math lagate ho toh SQL Server B-Tree ka order use nahi kar paata aur **Index Seek ki jagah poora Index/Table Scan** chalata hai!
- **Sahi (SARGable):** 'WHERE OrderDate >= '2026-01-01' AND OrderDate < '2027-01-01'', 'WHERE Total > 1000 / 1.18', aur 'WHERE Email LIKE 'rohit%'' (trailing wildcard B-Tree seek karta hai!).

2. Implicit Conversion Trap ('VARCHAR' vs 'NVARCHAR'):
Agar table ka 'Email' column 'VARCHAR' hai aur C# / Dapper / SP parameter 'NVARCHAR' bheja gaya, toh SQL Server har row ko silently 'CONVERT_IMPLICIT(NVARCHAR, Email)' me badalta hai — aur phir se **Index Seek toot kar Scan** ban jata hai! Actual Execution Plan me Yellow Warning triangle isko turant pakad leta hai!

3. Parameter Sniffing & 'SET STATISTICS IO ON':
Stored Procedure pehli baar jis parameter (jaise customer with 2 rows -> Nested Loops plan) par compile hota hai, wahi plan cache me save ho jata hai. Jab agla customer **10 lakh rows** ke saath aata hai toh purana Nested Loops plan freeze kar deta hai! Iska fix skewed queries me 'OPTION (RECOMPILE)', ya 'OPTIMIZE FOR UNKNOWN', ya split procedures hota hai. Tune karte waqt time ('ms') se zyada **'SET STATISTICS IO ON' me Logical Reads** kam karne par focus karein!`,
    englishInterview: `Interview Script (Speak Step-by-Step):

"When diagnosing slow SQL Server queries, I inspect Actual Execution Plans along with 'SET STATISTICS IO, TIME ON', targeting high Logical Reads, Table or Index Scans, Key Lookups, Implicit Conversions, and TempDB Hash/Sort spills rather than guessing.

First, I rewrite Non-SARGable predicates so indexed columns stay bare on one side of comparisons. Wrapping columns in functions like 'WHERE YEAR(OrderDate) = 2026', 'ISNULL(Col, '')', arithmetic like 'Total * 1.18 > 1000', or leading-wildcard 'LIKE '%term'' destroys B-Tree seekability; converting them to bounded date ranges ('>= '2026-01-01' AND < '2027-01-01'') restores fast Index Seeks. Second, I eliminate Implicit Conversions by aligning C#/Dapper parameter types ('DbType.AnsiString' vs 'NVARCHAR') with table column schemas.

Third, I watch for Parameter Sniffing in stored procedures, where a plan compiled for a skewed initial parameter (e.g., 2 rows choosing Nested Loops) causes catastrophic performance when reused for a high-volume key (1M rows needing Hash Match). Depending on query frequency, I resolve sniffing via 'OPTION (RECOMPILE)' on skewed ad-hoc reports, 'OPTIMIZE FOR UNKNOWN', local parameter copies, or splitting outlier tenant code paths cleanly while keeping column and index statistics updated regularly and inspecting Logical Reads first before adding unnecessary extra indexes that slow down production INSERT and UPDATE statements."`,
    codeExample: `USE PracticeShopDB;
GO

-- Ensure SARGable date index exists for testing
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Orders_OrderDate' AND object_id = OBJECT_ID('dbo.Orders'))
    CREATE NONCLUSTERED INDEX IX_Orders_OrderDate ON dbo.Orders (OrderDate) INCLUDE (TotalAmount, Status);
GO

SET STATISTICS IO ON;

-- 1. BAD Non-SARGable Query (Forces Full Scan because OrderDate is wrapped in YEAR/MONTH)
SELECT OrderId, TotalAmount FROM dbo.Orders
WHERE YEAR(OrderDate) = 2026 AND MONTH(OrderDate) = 11;

-- 2. GOOD SARGable Rewrite (Clean Index Seek on IX_Orders_OrderDate!)
SELECT OrderId, TotalAmount FROM dbo.Orders
WHERE OrderDate >= '2026-11-01' AND OrderDate < '2026-12-01'
OPTION (RECOMPILE); -- Prevents Parameter Sniffing skew on ad-hoc ranges

SET STATISTICS IO OFF;
-- Input: 4 rows in Nov 2026 | Output: Identical 4 orders, but Query #2 achieves Index Seek with minimal Logical Reads!`,
    diagramImage: 'images/sql-10-execution-plan-tuning.svg',
    diagramCaption:
      'Non-SARGable function/wildcard scans vs SARGable Index Seek rewrites, Parameter Sniffing, and Execution Plan warnings.',
    tags: ['SQL Server', 'Execution Plan', 'SARGable', 'Parameter Sniffing', 'Query Tuning'],
    updatedAt: '2026-11-28',
    createdAt: 1764205500000,
  },
];
