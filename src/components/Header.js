import React from 'react';

const Header = ({ backendStatus }) => {
  const getStatusBadge = () => {
    switch (backendStatus) {
      case 'connected':
        return <span className="badge bg-success">Backend Connected</span>;
      case 'disconnected':
        return <span className="badge bg-danger">Backend Disconnected</span>;
      default:
        return <span className="badge bg-warning">Checking...</span>;
    }
  };

  return (
    <header className="header">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <h1>AI Profitability Dashboard</h1>
          <div style={{ display: 'none', alignItems: 'center', gap: '0.5rem', color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>
            <span>•</span>
            <span>Real-time Analytics</span>
            <span>•</span>
            <span>AI-Powered Insights</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* {getStatusBadge()} */}
          <div className="date-display">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;