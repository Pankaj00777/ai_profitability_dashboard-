import React from 'react';

const Sidebar = ({ filters, onFilterChange }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ [name]: value });
  };

  return (
    <aside className="sidebar">
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>Filters & Controls</h2>
      </div>
      
      <div className="filter-group">
        <label htmlFor="startDate">Start Date</label>
        <input
          type="date"
          id="startDate"
          name="startDate"
          value={filters.startDate}
          onChange={handleInputChange}
        />
      </div>
      
      <div className="filter-group">
        <label htmlFor="endDate">End Date</label>
        <input
          type="date"
          id="endDate"
          name="endDate"
          value={filters.endDate}
          onChange={handleInputChange}
        />
      </div>
      
      <div className="filter-group">
        <label htmlFor="sku">SKU Search</label>
        <input
          type="text"
          id="sku"
          name="sku"
          placeholder="Enter SKU..."
          value={filters.sku}
          onChange={handleInputChange}
        />
      </div>
      
      <div className="filter-group">
        <label htmlFor="marketplace">Marketplace</label>
        <select
          id="marketplace"
          name="marketplace"
          value={filters.marketplace}
          onChange={handleInputChange}
        >
          <option value="all">All Marketplaces</option>
          <option value="amazon">Amazon</option>
          <option value="ebay">eBay</option>
          <option value="shopify">Shopify</option>
        </select>
      </div>

      <div style={{ marginTop: '2.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.2)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <div style={{ width: '8px', height: '8px', backgroundColor: '#4facfe', borderRadius: '50%' }}></div>
            <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>System Status</span>
          </div>
          <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.875rem', margin: 0 }}>All systems operational</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;