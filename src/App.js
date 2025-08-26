import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import RevenueProfitChart from './components/Charts/RevenueProfitChart';
import FeeBreakdownChart from './components/Charts/FeeBreakdownChart';
import ProfitabilityHeatmap from './components/Charts/ProfitabilityHeatmap';
import SKUTable from './components/SKUTable';
import AIInsightsPanel from './components/AIInsightsPanel';
import { getSKUData, getKPIData, getAnomalies, checkBackendHealth } from './services/database';
import './App.css';

function App() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    sku: '',
    marketplace: 'all'
  });
  const [loading, setLoading] = useState(true);
  const [anomalies, setAnomalies] = useState([]);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    checkBackendStatus();
    fetchData();
  }, [filters]);

  const checkBackendStatus = async () => {
    const isHealthy = await checkBackendHealth();
    setBackendStatus(isHealthy ? 'connected' : 'disconnected');
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch data from backend API
      const [skuData, kpiData, anomalyData] = await Promise.all([
        getSKUData(filters.startDate, filters.endDate, filters.sku),
        getKPIData(filters.startDate, filters.endDate),
        getAnomalies([], filters.startDate, filters.endDate)
      ]);
      
      setData(skuData);
      setMetrics(kpiData);
      setAnomalies(anomalyData);
      setFilteredData(skuData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters({...filters, ...newFilters});
  };

  if (loading) {
    return <div className="loading">Loading data...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchData}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar filters={filters} onFilterChange={handleFilterChange} />
      <div className="main-content">
        <Header backendStatus={backendStatus} />
        <KPICards metrics={metrics} />
        <div className="charts-row">
          <RevenueProfitChart data={filteredData} />
          <FeeBreakdownChart data={filteredData} />
        </div>
        <ProfitabilityHeatmap data={filteredData} />
        <SKUTable data={filteredData} anomalies={anomalies} />
      </div>
      <AIInsightsPanel data={filteredData} metrics={metrics} anomalies={anomalies} />
    </div>
  );
}

export default App;