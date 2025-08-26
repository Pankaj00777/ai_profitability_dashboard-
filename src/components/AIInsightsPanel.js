import React from 'react';

const AIInsightsPanel = ({ data, metrics, anomalies }) => {
  const generateInsights = () => {
    const insights = [];
    
    // Generate insights based on anomalies
    anomalies.forEach(anomaly => {
      if (anomaly.type === 'revenue') {
        if (anomaly.deviation > 0) {
          insights.push({
            type: 'positive',
            message: `Exceptional performance: ${anomaly.sku} revenue increased by ${anomaly.deviation.toFixed(2)}% on ${anomaly.date}.`,
            recommendation: 'Consider increasing inventory or running a promotion to capitalize on this demand.'
          });
        } else {
          insights.push({
            type: 'negative',
            message: `Revenue alert: ${anomaly.sku} revenue decreased by ${Math.abs(anomaly.deviation).toFixed(2)}% on ${anomaly.date}.`,
            recommendation: 'Investigate potential causes: pricing issues, stockouts, or increased competition.'
          });
        }
      }
    });
    
    // Generate insights based on profitability
    Object.entries(metrics.skuMetrics || {}).forEach(([sku, skuData]) => {
      if (skuData.margin < 0) {
        insights.push({
          type: 'critical',
          message: `Loss alert: ${sku} is operating at a negative margin of ${skuData.margin.toFixed(2)}%.`,
          recommendation: 'Consider price increases, cost reduction, or discontinuing this SKU.'
        });
      } else if (skuData.margin < 5) {
        insights.push({
          type: 'warning',
          message: `Low margin: ${sku} has a thin margin of ${skuData.margin.toFixed(2)}%.`,
          recommendation: 'Review fee structure and COGS to improve profitability.'
        });
      }
    });
    
    // If no specific insights, provide a general summary
    if (insights.length === 0) {
      insights.push({
        type: 'info',
        message: `Overall performance is stable with an average margin of ${metrics.profitMargin.toFixed(2)}%.`,
        recommendation: 'Continue monitoring for opportunities to optimize pricing and reduce costs.'
      });
    }
    
    return insights;
  };

  const insights = generateInsights();

  const handleExportCSV = () => {
    // Create CSV content
    const headers = ['Date', 'SKU', 'Product', 'Units', 'Revenue', 'Fees', 'COGS', 'Profit', 'Margin%'];
    const csvContent = [
      headers.join(','),
      ...data.map(item => {
        const revenue = item.units_sold * item.price;
        const cogs = item.units_sold * (item.cost_per_unit || 0);
        const fees = item.fee_amount || 0;
        const profit = revenue - fees - cogs;
        const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
        
        return [
          item.date,
          item.sku,
          `"${item.product_name}"`,
          item.units_sold,
          revenue.toFixed(2),
          fees.toFixed(2),
          cogs.toFixed(2),
          profit.toFixed(2),
          margin.toFixed(2)
        ].join(',');
      })
    ].join('\n');
    
    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'profitability_data.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    alert('PDF export functionality would be implemented with a library like jsPDF or by calling a backend service.');
  };

  return (
    <div className="ai-insights-panel">
      <h2>AI Insights & Recommendations</h2>
      <div className="insights-list">
        {insights.map((insight, index) => (
          <div key={index} className={`insight ${insight.type}`}>
            <h3>{insight.type.charAt(0).toUpperCase() + insight.type.slice(1)}</h3>
            <p>{insight.message}</p>
            <div className="recommendation">
              <strong>Recommendation:</strong> {insight.recommendation}
            </div>
          </div>
        ))}
      </div>
      <div className="export-options">
        <h3>Export Options</h3>
        <button className="export-btn" onClick={handleExportCSV}>Download CSV</button>
        <button className="export-btn" onClick={handleExportPDF}>Generate PDF Report</button>
      </div>
    </div>
  );
};

export default AIInsightsPanel;