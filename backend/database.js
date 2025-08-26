// const mysql = require("mysql2/promise");

// const dbConfig = {
//   host: "hackathon-db.ccheyog04mb7.us-east-1.rds.amazonaws.com",
//   user: "root",
//   password: "FjYmUvZSkNgft6Yt",
//   database: "app_user_db_amdiq_ergode_brands",
// };

// let connection;

// const connectToDatabase = async () => {
//   try {
//     if (!connection) {
//       connection = await mysql.createConnection(dbConfig);
//       console.log("✅ Connected to database successfully");
//     }
//     return connection;
//   } catch (error) {
//     console.error("❌ Error connecting to database:", error);
//     throw error;
//   }
// };

// const queryDatabase = async (sql, params = []) => {
//   try {
//     const conn = await connectToDatabase();
//     const [results] = await conn.execute(sql, params);
//     return results;
//   } catch (error) {
//     console.error("❌ Error executing query:", error);
//     throw error;
//   }
// };

// const getSKUData = async (startDate, endDate, skuFilter = "", marketplace = "all") => {
//     try {
//       let whereClause = "WHERE s.transaction_date BETWEEN ? AND ?";
//       let params = [startDate, endDate];
  
//       if (skuFilter) {
//         whereClause += " AND s.sku LIKE ?";
//         params.push(`%${skuFilter}%`);
//       }
  
//       if (marketplace && marketplace !== "all") {
//         whereClause += " AND s.marketplace = ?";
//         params.push(marketplace);
//       }
  
//       const sql = `
//         SELECT 
//           s.transaction_date as date,
//           s.order_id,
//           s.sku,
//           s.units as units_sold,
//           s.price,
//           s.currency,
//           COALESCE(c.cost_per_unit, 0) as cost_per_unit,
//           COALESCE(SUM(f.fee_amount), 0) as total_fees,
//           GROUP_CONCAT(DISTINCT f.fee_type) as fee_types,
//           p.title as product_name,
//           p.category,
//           p.brand,
//           s.marketplace,
//           (s.price * s.units) as total_revenue,
//           (COALESCE(c.cost_per_unit, 0) * s.units) as total_cogs,
//           (s.price * s.units) - (COALESCE(c.cost_per_unit, 0) * s.units) as gross_profit,
//           (s.price * s.units) - (COALESCE(c.cost_per_unit, 0) * s.units) - COALESCE(SUM(f.fee_amount), 0) as net_profit
//         FROM finance_data s
//         LEFT JOIN (
//           SELECT 
//             c1.sku,
//             c1.cost_per_unit,
//             c1.effective_date
//           FROM catalog_item_details c1
//           INNER JOIN (
//             SELECT 
//               sku,
//               MAX(effective_date) as max_date
//             FROM catalog_item_details
//             WHERE effective_date <= ?
//             GROUP BY sku
//           ) c2 ON c1.sku = c2.sku AND c1.effective_date = c2.max_date
//         ) c ON s.sku = c.sku
//         LEFT JOIN (
//           SELECT 
//             o.order_id,
//             i.sku,
//             o.fee_type,
//             o.fee_amount
//           FROM all_marketplace_order_data o
//           JOIN all_marketplace_order_item_data i ON o.order_id = i.order_id
//         ) f ON s.order_id = f.order_id AND s.sku = f.sku
//         LEFT JOIN catalog_item_details p ON s.sku = p.sku
//         ${whereClause}
//         GROUP BY s.transaction_date, s.order_id, s.sku, s.units, s.price, s.currency, 
//                  c.cost_per_unit, p.title, p.category, p.brand, s.marketplace
//         ORDER BY s.transaction_date DESC, s.sku
//       `;
  
//       params.unshift(endDate); // Add endDate for the cost subquery
//       return await queryDatabase(sql, params);
//     } catch (error) {
//       console.error("Error in getSKUData:", error);
//       throw error;
//     }
//   };
  
//   const getKPIData = async (startDate, endDate, marketplace = "all") => {
//     try {
//       let whereClause = "WHERE s.transaction_date BETWEEN ? AND ?";
//       let params = [startDate, endDate];
  
//       if (marketplace && marketplace !== "all") {
//         whereClause += " AND s.marketplace = ?";
//         params.push(marketplace);
//       }
  
//       const sql = `
//         SELECT 
//           SUM(s.units) as total_units,
//           SUM(s.price * s.units) as total_revenue,
//           SUM(COALESCE(c.cost_per_unit, 0) * s.units) as total_cogs,
//           SUM(COALESCE(f.fee_amount, 0)) as total_fees,
//           SUM(s.price * s.units) - SUM(COALESCE(c.cost_per_unit, 0) * s.units) as gross_profit,
//           SUM(s.price * s.units) - SUM(COALESCE(c.cost_per_unit, 0) * s.units) - SUM(COALESCE(f.fee_amount, 0)) as net_profit,
//           COUNT(DISTINCT s.order_id) as total_orders,
//           COUNT(DISTINCT s.sku) as unique_skus
//         FROM finance_data s
//         LEFT JOIN (
//           SELECT 
//             c1.sku,
//             c1.cost_per_unit,
//             c1.effective_date
//           FROM catalog_item_details c1
//           INNER JOIN (
//             SELECT 
//               sku,
//               MAX(effective_date) as max_date
//             FROM catalog_item_details
//             WHERE effective_date <= ?
//             GROUP BY sku
//           ) c2 ON c1.sku = c2.sku AND c1.effective_date = c2.max_date
//         ) c ON s.sku = c.sku
//         LEFT JOIN (
//           SELECT 
//             o.order_id,
//             i.sku,
//             SUM(o.fee_amount) as fee_amount
//           FROM all_marketplace_order_data o
//           JOIN all_marketplace_order_item_data i ON o.order_id = i.order_id
//           GROUP BY o.order_id, i.sku
//         ) f ON s.order_id = f.order_id AND s.sku = f.sku
//         ${whereClause}
//       `;
  
//       params.unshift(endDate);
//       const results = await queryDatabase(sql, params);
//       return results[0] || {};
//     } catch (error) {
//       console.error("Error in getKPIData:", error);
//       throw error;
//     }
//   };

// const getAnomalies = async (startDate, endDate) => {
//   const sql = `
//     WITH sku_sales AS (
//       SELECT 
//         s.sku,
//         s.transaction_date,
//         s.units as units_sold,
//         AVG(s.units) OVER (PARTITION BY s.sku) as avg_units,
//         STDDEV(s.units) OVER (PARTITION BY s.sku) as std_units
//       FROM finance_data s
//       WHERE s.transaction_date BETWEEN ? AND ?
//     )
//     SELECT 
//       sku,
//       transaction_date,
//       units_sold,
//       avg_units,
//       std_units,
//       (units_sold - avg_units) / NULLIF(std_units, 0) as z_score
//     FROM sku_sales
//     WHERE ABS(units_sold - avg_units) > avg_units * 0.5
//        OR (std_units > 0 AND ABS((units_sold - avg_units) / std_units) > 2)
//     ORDER BY ABS(units_sold - avg_units) DESC
//   `;
//   return await queryDatabase(sql, [startDate, endDate]);
// };

// // Additional function to get SKU performance summary
// const getSKUSummary = async (startDate, endDate) => {
//   const sql = `
//     SELECT 
//       s.sku,
//       p.title as product_name,
//       p.category,
//       p.brand,
//       SUM(s.units) as total_units_sold,
//       SUM(s.price * s.units) as total_revenue,
//       SUM(COALESCE(c.cost_per_unit, 0) * s.units) as total_cogs,
//       SUM(COALESCE(f.fee_amount, 0)) as total_fees,
//       SUM(s.price * s.units) - SUM(COALESCE(c.cost_per_unit, 0) * s.units) as gross_profit,
//       SUM(s.price * s.units) - SUM(COALESCE(c.cost_per_unit, 0) * s.units) - SUM(COALESCE(f.fee_amount, 0)) as net_profit,
//       AVG(s.price) as avg_price,
//       AVG(COALESCE(c.cost_per_unit, 0)) as avg_cost
//     FROM finance_data s
//     LEFT JOIN (
//       SELECT 
//         c1.sku,
//         c1.cost_per_unit,
//         c1.effective_date
//       FROM catalog_item_details c1
//       INNER JOIN (
//         SELECT 
//           sku,
//           MAX(effective_date) as max_date
//         FROM catalog_item_details
//         WHERE effective_date <= ?
//         GROUP BY sku
//       ) c2 ON c1.sku = c2.sku AND c1.effective_date = c2.max_date
//     ) c ON s.sku = c.sku
//     LEFT JOIN (
//       SELECT 
//         o.order_id,
//         i.sku,
//         SUM(o.fee_amount) as fee_amount
//       FROM all_marketplace_order_data o
//       JOIN all_marketplace_order_item_data i ON o.order_id = i.order_id
//       GROUP BY o.order_id, i.sku
//     ) f ON s.order_id = f.order_id AND s.sku = f.sku
//     LEFT JOIN catalog_item_details p ON s.sku = p.sku
//     WHERE s.transaction_date BETWEEN ? AND ?
//     GROUP BY s.sku, p.title, p.category, p.brand
//     ORDER BY total_revenue DESC
//   `;
//   return await queryDatabase(sql, [endDate, startDate, endDate]);
// };

// module.exports = {
//   connectToDatabase,
//   queryDatabase,
//   getSKUData,
//   getKPIData,
//   getAnomalies,
//   getSKUSummary
// };