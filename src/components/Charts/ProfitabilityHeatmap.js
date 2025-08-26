import React from 'react';

const ProfitabilityHeatmap = ({ data }) => {
  // Process data for the heatmap
  const processHeatmapData = () => {
    const skuDates = {};
    
    data.forEach(item => {
      if (!skuDates[item.sku]) {
        skuDates[item.sku] = {};
      }
      
      const revenue = item.units_sold * item.price;
      const cogs = item.units_sold * (item.cost_per_unit || 0);
      const fees = item.fee_amount || 0;
      const profit = revenue - fees - cogs;
      const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
      
      if (!skuDates[item.sku][item.date]) {
        skuDates[item.sku][item.date] = 0;
      }
      
      skuDates[item.sku][item.date] += margin;
    });
    
    return skuDates;
  };

  const heatmapData = processHeatmapData();
  const skus = Object.keys(heatmapData);
  const dates = [...new Set(data.map(item => item.date))].sort();

  const getColor = (value) => {
    if (value >= 20) return '#006837'; // Dark green for high margin
    if (value >= 10) return '#31a354'; // Green for good margin
    if (value >= 0) return '#78c679';  // Light green for positive margin
    if (value >= -10) return '#fed976'; // Yellow for slightly negative
    if (value >= -20) return '#feb24c'; // Orange for negative
    return '#f03b20'; // Red for very negative
  };

  return (
    <div className="chart-container">
      <h2>Profitability Heatmap (Margin % by SKU/Date)</h2>
      <div className="heatmap" style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th style={{ padding: '8px', textAlign: 'left' }}>SKU</th>
              {dates.map(date => (
                <th key={date} style={{ padding: '8px', textAlign: 'center', fontSize: '10px' }}>
                  {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {skus.map(sku => (
              <tr key={sku}>
                <td style={{ padding: '8px', fontWeight: 'bold' }}>{sku}</td>
                {dates.map(date => (
                  <td 
                    key={date} 
                    style={{ 
                      padding: '8px', 
                      backgroundColor: heatmapData[sku][date] !== undefined ? getColor(heatmapData[sku][date]) : '#f7f7f7',
                      textAlign: 'center',
                      fontSize: '10px'
                    }}
                    title={`${sku} on ${date}: ${heatmapData[sku][date] !== undefined ? heatmapData[sku][date].toFixed(2) + '%' : 'No data'}`}
                  >
                    {heatmapData[sku][date] !== undefined ? heatmapData[sku][date].toFixed(0) + '%' : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProfitabilityHeatmap;