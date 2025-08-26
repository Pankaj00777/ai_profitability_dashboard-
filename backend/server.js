const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database configuration
const dbConfig = {
  host: 'hackathon-db.ccheyog04mb7.us-east-1.rds.amazonaws.com',
  user: 'root',
  password: 'FjYmUvZSkNgft6Yt',
  database: 'app_user_db_amdiq_ergode_brands'
};

// Create database connection pool
let pool;

const initializeDatabase = async () => {
  try {
    pool = mysql.createPool(dbConfig);
    console.log('Database connection pool created successfully');
  } catch (error) {
    console.error('Error creating database pool:', error);
  }
};

// Initialize database on startup
initializeDatabase();

// API Routes

// Get SKU data with filters
app.get('/api/sku-data', async (req, res) => {
  try {
    const { startDate, endDate, sku } = req.query;
    
    let whereClause = 'WHERE s.transaction_date BETWEEN ? AND ?';
    let params = [startDate, endDate];
    
    if (sku && sku.trim() !== '') {
      whereClause += ' AND s.sku LIKE ?';
      params.push(`%${sku.trim()}%`);
    }
    
    const sql = `
      SELECT 
        s.transaction_date as date,
        s.order_id,
        s.sku,
        s.units as units_sold,
        s.price,
        s.currency,
        COALESCE(c.cost_per_unit, 0) as cost_per_unit,
        COALESCE(f.fee_amount, 0) as fee_amount,
        COALESCE(f.fee_type, 'marketplace') as fee_type,
        COALESCE(p.title, 'Unknown Product') as product_name,
        COALESCE(p.category, 'Uncategorized') as category,
        COALESCE(p.brand, 'Unknown Brand') as brand
      FROM finance_data s
      LEFT JOIN catalog_item_details c ON s.sku = c.sku
      LEFT JOIN (
        SELECT 
          o.order_id,
          i.sku,
          SUM(o.fee_amount) as fee_amount,
          o.fee_type
        FROM all_marketplace_order_data o
        JOIN all_marketplace_order_item_data i ON o.order_id = i.order_id
        GROUP BY o.order_id, i.sku, o.fee_type
      ) f ON s.order_id = f.order_id AND s.sku = f.sku
      LEFT JOIN catalog_item_details p ON s.sku = p.sku
      ${whereClause}
      ORDER BY s.transaction_date DESC, s.sku
      LIMIT 1000
    `;
    
    const [results] = await pool.execute(sql, params);
    res.json(results);
  } catch (error) {
    console.error('Error fetching SKU data:', error);
    res.status(500).json({ error: 'Failed to fetch SKU data' });
  }
});

// Get KPI metrics
app.get('/api/kpi-data', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const sql = `
      SELECT 
        SUM(s.units * s.price) as totalRevenue,
        SUM(COALESCE(f.fee_amount, 0)) as totalFees,
        SUM(s.units * COALESCE(c.cost_per_unit, 0)) as totalCOGS
      FROM finance_data s
      LEFT JOIN catalog_item_details c ON s.sku = c.sku
      LEFT JOIN (
        SELECT 
          o.order_id,
          i.sku,
          SUM(o.fee_amount) as fee_amount
        FROM all_marketplace_order_data o
        JOIN all_marketplace_order_item_data i ON o.order_id = i.order_id
        GROUP BY o.order_id, i.sku
      ) f ON s.order_id = f.order_id AND s.sku = f.sku
      WHERE s.transaction_date BETWEEN ? AND ?
    `;
    
    const [results] = await pool.execute(sql, [startDate, endDate]);
    const data = results[0];
    
    const totalRevenue = parseFloat(data.totalRevenue) || 0;
    const totalFees = parseFloat(data.totalFees) || 0;
    const totalCOGS = parseFloat(data.totalCOGS) || 0;
    const netProfit = totalRevenue - totalFees - totalCOGS;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    
    res.json({
      totalRevenue,
      totalFees,
      totalCOGS,
      netProfit,
      profitMargin: parseFloat(profitMargin.toFixed(2))
    });
  } catch (error) {
    console.error('Error fetching KPI data:', error);
    res.status(500).json({ error: 'Failed to fetch KPI data' });
  }
});

// Get anomalies
app.get('/api/anomalies', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const sql = `
      SELECT 
        s.transaction_date as date,
        s.sku,
        SUM(s.units * s.price) as dailyRevenue
      FROM finance_data s
      WHERE s.transaction_date BETWEEN ? AND ?
      GROUP BY s.transaction_date, s.sku
      ORDER BY s.transaction_date DESC
    `;
    
    const [results] = await pool.execute(sql, [startDate, endDate]);
    
    // Simple anomaly detection based on revenue spikes
    const anomalies = [];
    const dailyRevenue = {};
    
    results.forEach(item => {
      if (!dailyRevenue[item.date]) {
        dailyRevenue[item.date] = 0;
      }
      dailyRevenue[item.date] += parseFloat(item.dailyRevenue);
    });
    
    const revenues = Object.values(dailyRevenue);
    const avgRevenue = revenues.reduce((sum, rev) => sum + rev, 0) / revenues.length;
    const threshold = avgRevenue * 1.5; // 1.5x average is considered anomalous
    
    Object.entries(dailyRevenue).forEach(([date, revenue]) => {
      if (revenue > threshold) {
        anomalies.push({
          date: date,
          type: 'revenue',
          deviation: ((revenue - avgRevenue) / avgRevenue) * 100,
          sku: 'Multiple',
          severity: 'high'
        });
      }
    });
    
    res.json(anomalies);
  } catch (error) {
    console.error('Error fetching anomalies:', error);
    res.status(500).json({ error: 'Failed to fetch anomalies' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  if (pool) {
    await pool.end();
    console.log('Database connection pool closed');
  }
  process.exit(0);
});