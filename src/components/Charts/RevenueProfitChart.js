import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const RevenueProfitChart = ({ data }) => {
  // Process data for the chart
  const processChartData = () => {
    const dailyData = {};
    
    data.forEach(item => {
      if (!dailyData[item.date]) {
        dailyData[item.date] = {
          date: item.date,
          revenue: 0,
          profit: 0
        };
      }
      
      const revenue = item.units_sold * item.price;
      const cogs = item.units_sold * (item.cost_per_unit || 0);
      const fees = item.fee_amount || 0;
      const profit = revenue - fees - cogs;
      
      dailyData[item.date].revenue += revenue;
      dailyData[item.date].profit += profit;
    });
    
    return Object.values(dailyData).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const chartData = processChartData();

  return (
    <div className="chart-container">
      <h2>Revenue vs Profit Over Time</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip formatter={(value) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, '']} />
          <Legend />
          <Line type="monotone" dataKey="revenue" stroke="#8884d8" activeDot={{ r: 8 }} />
          <Line type="monotone" dataKey="profit" stroke="#82ca9d" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueProfitChart;