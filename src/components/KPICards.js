import React from 'react';

const KPICards = ({ metrics }) => {
  const {
    totalRevenue = 0,
    totalFees = 0,
    totalCOGS = 0,
    netProfit = 0,
    profitMargin = 0
  } = metrics;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <div className="kpi-cards">
      <div className="kpi-card">
        <div className="icon-container primary">
          💰
        </div>
        <h3>Total Revenue</h3>
        <div className="value">
          {formatCurrency(totalRevenue)}
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="icon-container warning">
          📊
        </div>
        <h3>Total Fees</h3>
        <div className="value">
          {formatCurrency(totalFees)}
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="icon-container info">
          📦
        </div>
        <h3>Total COGS</h3>
        <div className="value">
          {formatCurrency(totalCOGS)}
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="icon-container success">
          📈
        </div>
        <h3>Net Profit</h3>
        <div className={`value ${netProfit >= 0 ? 'positive' : 'negative'}`}>
          {formatCurrency(netProfit)}
        </div>
      </div>
      
      <div className="kpi-card">
        <div className="icon-container purple">
          🎯
        </div>
        <h3>Profit Margin</h3>
        <div className={`value ${profitMargin >= 0 ? 'positive' : 'negative'}`}>
          {formatPercentage(profitMargin)}
        </div>
      </div>
    </div>
  );
};

export default KPICards;