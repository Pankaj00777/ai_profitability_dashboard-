// API service for the AI Profitability Dashboard
// This service communicates with the backend API

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const getSKUData = async (startDate, endDate, skuFilter = '') => {
  try {
    const params = new URLSearchParams({
      startDate,
      endDate,
      ...(skuFilter && { sku: skuFilter })
    });
    
    const response = await fetch(`${API_BASE_URL}/sku-data?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching SKU data:', error);
    // Fallback to mock data if API fails
    return generateMockData(startDate, endDate, skuFilter);
  }
};

export const getKPIData = async (startDate, endDate) => {
  try {
    const params = new URLSearchParams({ startDate, endDate });
    const response = await fetch(`${API_BASE_URL}/kpi-data?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching KPI data:', error);
    // Fallback to mock data if API fails
    return {
      totalRevenue: 2847392,
      totalFees: 426108,
      totalCOGS: 1423696,
      netProfit: 997588,
      profitMargin: 35.1
    };
  }
};

export const getAnomalies = async (data, startDate, endDate) => {
  try {
    const params = new URLSearchParams({ startDate, endDate });
    const response = await fetch(`${API_BASE_URL}/anomalies?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching anomalies:', error);
    // Fallback to mock anomalies if API fails
    return generateMockAnomalies(data);
  }
};

// Health check for backend
export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    return false;
  }
};

// Fallback mock data functions
const generateMockData = (startDate, endDate, skuFilter = '') => {
  const skus = ['SKU001', 'SKU002', 'SKU003', 'SKU004', 'SKU005'];
  const products = {
    'SKU001': 'Wireless Bluetooth Headphones',
    'SKU002': 'Smart Watch Pro',
    'SKU003': 'USB-C Fast Charger',
    'SKU004': 'Portable Bluetooth Speaker',
    'SKU005': 'Premium Phone Case'
  };
  const categories = {
    'SKU001': 'Audio',
    'SKU002': 'Wearables',
    'SKU003': 'Accessories',
    'SKU004': 'Audio',
    'SKU005': 'Accessories'
  };
  const brands = {
    'SKU001': 'SoundMax',
    'SKU002': 'TechTime',
    'SKU003': 'PowerUp',
    'SKU004': 'AudioWave',
    'SKU005': 'CaseCraft'
  };
  
  const data = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Generate data for each day in the range
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    
    skus.forEach(sku => {
      // Skip if SKU filter is applied and doesn't match
      if (skuFilter && !sku.toLowerCase().includes(skuFilter.toLowerCase())) {
        return;
      }
      
      // Generate realistic sales data
      const baseUnits = Math.floor(Math.random() * 30) + 5; // 5-35 units
      const weekendBoost = [0, 6].includes(d.getDay()) ? 1.5 : 1; // Weekend boost
      const units = Math.floor(baseUnits * weekendBoost);
      
      const price = Math.floor(Math.random() * 80) + 20; // $20-$100
      const cost = price * (0.4 + Math.random() * 0.3); // 40-70% of price
      const fees = price * units * (0.08 + Math.random() * 0.12); // 8-20% fees
      
      data.push({
        date: dateStr,
        order_id: `ORD${Math.floor(Math.random() * 10000)}`,
        sku: sku,
        units_sold: units,
        price: price,
        currency: 'USD',
        cost_per_unit: cost,
        fee_amount: fees,
        fee_type: 'marketplace',
        product_name: products[sku],
        category: categories[sku],
        brand: brands[sku]
      });
    });
  }
  
  return data;
};

const generateMockAnomalies = (data) => {
  const anomalies = [];
  
  // Simple anomaly detection based on revenue spikes
  const dailyRevenue = {};
  data.forEach(item => {
    if (!dailyRevenue[item.date]) {
      dailyRevenue[item.date] = 0;
    }
    dailyRevenue[item.date] += item.units_sold * item.price;
  });
  
  const revenues = Object.values(dailyRevenue);
  const avgRevenue = revenues.reduce((sum, rev) => sum + rev, 0) / revenues.length;
  const threshold = avgRevenue * 2; // 2x average is considered anomalous
  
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
  
  return anomalies;
};