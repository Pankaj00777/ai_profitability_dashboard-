import React from 'react';

const SKUTable = ({ data, anomalies }) => {
  // Aggregate data by SKU
  const skuData = {};
  
  data.forEach(item => {
    if (!skuData[item.sku]) {
      skuData[item.sku] = {
        sku: item.sku,
        product_name: item.product_name,
        units: 0,
        revenue: 0,
        fees: 0,
        cogs: 0,
        profit: 0,
        margin: 0,
        dailyData: {}
      };
    }
    
    const revenue = item.units_sold * item.price;
    const cogs = item.units_sold * (item.cost_per_unit || 0);
    const fees = item.fee_amount || 0;
    const profit = revenue - fees - cogs;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    
    skuData[item.sku].units += item.units_sold;
    skuData[item.sku].revenue += revenue;
    skuData[item.sku].fees += fees;
    skuData[item.sku].cogs += cogs;
    skuData[item.sku].profit += profit;
    
    // Store daily data for sparkline
    if (!skuData[item.sku].dailyData[item.date]) {
      skuData[item.sku].dailyData[item.date] = 0;
    }
    skuData[item.sku].dailyData[item.date] += profit;
  });
  
  // Calculate margin for each SKU
  Object.keys(skuData).forEach(sku => {
    skuData[sku].margin = skuData[sku].revenue > 0 ? 
      (skuData[sku].profit / skuData[sku].revenue) * 100 : 0;
  });
  
  // Create sparkline data
  Object.keys(skuData).forEach(sku => {
    const dailyData = skuData[sku].dailyData;
    const dates = Object.keys(dailyData).sort();
    skuData[sku].sparklineData = dates.map(date => dailyData[date]);
  });

  // Check for anomalies
  const hasAnomaly = (sku) => {
    return anomalies.some(anomaly => anomaly.sku === sku);
  };

  return (
    <div className="sku-table mt-4">
      <h2>SKU Performance</h2>
      <div style={{overflow:'auto'}}>
     
      <table>
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th>Units</th>
            <th>Revenue</th>
            <th>Fees</th>
            <th>COGS</th>
            <th>Profit</th>
            <th>Margin %</th>
            <th>Trend</th>
          </tr>
        </thead>
        <tbody>
          {Object.values(skuData).map(sku => (
            <tr key={sku.sku} className={hasAnomaly(sku.sku) ? 'has-anomaly' : ''}>
              <td>{sku.sku}</td>
              <td>{sku.product_name}</td>
              <td>{sku.units.toLocaleString()}</td>
              <td>${sku.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td>${sku.fees.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td>${sku.cogs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td>${sku.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td className={sku.margin < 0 ? 'negative' : 'positive'}>
                {sku.margin.toFixed(2)}%
              </td>
              <td>
                <div className="sparkline">
                  {sku.sparklineData && sku.sparklineData.map((value, i) => (
                    <div 
                      key={i} 
                      className="sparkline-bar" 
                      style={{ height: `${Math.max(0, (value / Math.max(...sku.sparklineData.map(Math.abs))) * 20)}px` }}
                    ></div>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default SKUTable;