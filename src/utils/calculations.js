export const calculateMetrics = (data) => {
  let totalRevenue = 0;
  let totalFees = 0;
  let totalCOGS = 0;
  let skuMetrics = {};
  
  data.forEach(item => {
    const revenue = item.units_sold * item.price;
    const cogs = item.units_sold * (item.cost_per_unit || 0);
    const fees = item.fee_amount || 0;
    
    totalRevenue += revenue;
    totalFees += fees;
    totalCOGS += cogs;
    
    // SKU-level metrics
    if (!skuMetrics[item.sku]) {
      skuMetrics[item.sku] = {
        revenue: 0,
        fees: 0,
        cogs: 0,
        units: 0
      };
    }
    
    skuMetrics[item.sku].revenue += revenue;
    skuMetrics[item.sku].fees += fees;
    skuMetrics[item.sku].cogs += cogs;
    skuMetrics[item.sku].units += item.units_sold;
  });
  
  const netProfit = totalRevenue - totalFees - totalCOGS;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  
  // Calculate SKU-level margins
  Object.keys(skuMetrics).forEach(sku => {
    const skuData = skuMetrics[sku];
    const skuNetProfit = skuData.revenue - skuData.fees - skuData.cogs;
    skuMetrics[sku].margin = skuData.revenue > 0 ? (skuNetProfit / skuData.revenue) * 100 : 0;
  });
  
  return {
    totalRevenue,
    totalFees,
    totalCOGS,
    netProfit,
    profitMargin,
    skuMetrics
  };
};

export const detectAnomalies = (data) => {
  const anomalies = [];
  
  // Group data by SKU and date
  const skuDateMap = {};
  data.forEach(item => {
    const key = `${item.sku}_${item.date}`;
    if (!skuDateMap[key]) {
      skuDateMap[key] = {
        revenue: 0,
        fees: 0,
        units: 0,
        date: item.date,
        sku: item.sku
      };
    }
    
    skuDateMap[key].revenue += item.units_sold * item.price;
    skuDateMap[key].fees += item.fee_amount || 0;
    skuDateMap[key].units += item.units_sold;
  });
  
  // Calculate averages and standard deviations for each SKU
  const skuStats = {};
  Object.values(skuDateMap).forEach(entry => {
    if (!skuStats[entry.sku]) {
      skuStats[entry.sku] = {
        revenues: [],
        fees: [],
        units: []
      };
    }
    
    skuStats[entry.sku].revenues.push(entry.revenue);
    skuStats[entry.sku].fees.push(entry.fees);
    skuStats[entry.sku].units.push(entry.units);
  });
  
  // Detect anomalies (values beyond 2 standard deviations)
  Object.keys(skuStats).forEach(sku => {
    const stats = skuStats[sku];
    
    const avgRevenue = stats.revenues.reduce((a, b) => a + b, 0) / stats.revenues.length;
    const revenueStdDev = Math.sqrt(stats.revenues.reduce((sq, n) => sq + Math.pow(n - avgRevenue, 2), 0) / stats.revenues.length);
    
    stats.revenues.forEach((revenue, i) => {
      if (Math.abs(revenue - avgRevenue) > 2 * revenueStdDev) {
        anomalies.push({
          type: 'revenue',
          sku,
          date: Object.values(skuDateMap).find(entry => entry.sku === sku && entry.revenue === revenue)?.date,
          value: revenue,
          expected: avgRevenue,
          deviation: ((revenue - avgRevenue) / avgRevenue) * 100
        });
      }
    });
  });
  
  return anomalies;
};