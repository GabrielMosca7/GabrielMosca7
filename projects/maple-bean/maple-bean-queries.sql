-- Maple & Bean Q3 2026 (simulated data). SQLite syntax.
-- Tables: monthly, weekly, weekday, hourly, items (loaded from projects/maple-bean/data/*.csv)

-- 1. Do the tables agree with each other?
SELECT ROUND(SUM(Revenue), 0) AS q3_revenue,
       ROUND(100.0 * SUM(Gross_Profit) / SUM(Revenue), 1) AS margin_pct,
       SUM(Orders) AS orders
FROM monthly;

-- 2. Which weekday earns the most?
SELECT Weekday,
       ROUND(Avg_Daily_Revenue, 0) AS avg_daily_revenue,
       ROUND(100.0 * (Avg_Daily_Revenue /
         (SELECT Avg_Daily_Revenue FROM weekday WHERE Weekday = 'Monday') - 1), 0) AS pct_vs_monday
FROM weekday
ORDER BY Avg_Daily_Revenue DESC;

-- 3. Which hours are busiest?
SELECT Hour,
       ROUND(Avg_Revenue_per_Day, 0) AS avg_revenue_per_day
FROM hourly
ORDER BY Avg_Revenue_per_Day DESC
LIMIT 3;

-- 4. Which category keeps the most of each dollar?
SELECT Category,
       ROUND(SUM(Revenue), 0)       AS revenue,
       ROUND(SUM(Gross_Profit), 0)  AS gross_profit,
       ROUND(100.0 * SUM(Gross_Profit) / SUM(Revenue), 1) AS margin_pct
FROM items
GROUP BY Category
ORDER BY margin_pct;
