import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const FeeBreakdownChart = ({ data }) => {
  // Process data for the chart
  const processChartData = () => {
    const feeData = {
      marketplace: 0,
      shipping: 0,
      payment: 0,
      other: 0
    };
    
    data.forEach(item => {
      const feeType = item.fee_type || 'marketplace';
      if (feeData[feeType] !== undefined) {
        feeData[feeType] += item.fee_amount || 0;
      } else {
        feeData.other += item.fee_amount || 0;
      }
    });
    
    return Object.entries(feeData).map(([name, value]) => ({ name, value }));
  };

  const chartData = processChartData();
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  console.log(chartData);
  
  return (
    <div className="chart-container">
      <h2>Fee Breakdown</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, '']} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FeeBreakdownChart;