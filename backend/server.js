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
    
    let whereClause = 'WHERE f.cnt_posted_date BETWEEN ? AND ?';
    let params = [startDate, endDate];
    
    if (sku && sku.trim() !== '') {
      whereClause += ' AND f.seller_sku LIKE ?';
      params.push(`%${sku.trim()}%`);
    }
    
    const sql = `
      SELECT 
        f.cnt_posted_date as date,
        f.amazon_order_id as order_id,
        f.seller_sku as sku,
        f.quantity as units_sold,
        f.total as price,
        f.currency_code as currency,
        COALESCE(c.item_cogs, 0) as cost_per_unit,
        COALESCE(f.other_transaction_fees, 0) as total_fees,
        'marketplace' as fee_types,
        COALESCE(c.item_name, f.line_item_name, 'Unknown Product') as product_name,
        'Electronics' as category,
        'Unknown Brand' as brand,
        f.marketplace,
        (f.total * f.quantity) as total_revenue,
        (COALESCE(c.item_cogs, 0) * f.quantity) as total_cogs,
        (f.total * f.quantity) - (COALESCE(c.item_cogs, 0) * f.quantity) as gross_profit,
        (f.total * f.quantity) - (COALESCE(c.item_cogs, 0) * f.quantity) - COALESCE(f.other_transaction_fees, 0) as net_profit
      FROM finance_data f
      LEFT JOIN catalog_item_details c ON f.seller_sku = c.listing_sku
      ${whereClause}
      ORDER BY f.cnt_posted_date DESC, f.seller_sku
      LIMIT 1000
    `;
    
    const [results] = await pool.execute(sql, params);
    res.json(results);
  } catch (error) {
    console.error('Error fetching SKU data:', error);
    res.status(500).json({ error: 'Failed to fetch SKU data', details: error.message });
  }
});

// Get KPI metrics
app.get('/api/kpi-data', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const sql = `
      SELECT 
        SUM(f.total * f.quantity) as totalRevenue,
        SUM(COALESCE(f.other_transaction_fees, 0)) as totalFees,
        SUM(f.quantity * COALESCE(c.item_cogs, 0)) as totalCOGS
      FROM finance_data f
      LEFT JOIN catalog_item_details c ON f.seller_sku = c.listing_sku
      WHERE f.cnt_posted_date BETWEEN ? AND ?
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
    res.status(500).json({ error: 'Failed to fetch KPI data', details: error.message });
  }
});

// Get anomalies
app.get('/api/anomalies', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const sql = `
      SELECT 
        f.cnt_posted_date as date,
        f.seller_sku as sku,
        SUM(f.total * f.quantity) as dailyRevenue
      FROM finance_data f
      WHERE f.cnt_posted_date BETWEEN ? AND ?
      GROUP BY f.cnt_posted_date, f.seller_sku
      ORDER BY f.cnt_posted_date DESC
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
    res.status(500).json({ error: 'Failed to fetch anomalies', details: error.message });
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