import React from 'react';

const SimpleIndex = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: 'blue', fontSize: '2rem' }}>Smart Inventory System</h1>
      <p style={{ color: 'green', fontSize: '1.2rem' }}>Dashboard Loading...</p>
      
      <div style={{ marginTop: '20px', padding: '20px', backgroundColor: 'white', borderRadius: '8px' }}>
        <h2>System Features:</h2>
        <ul>
          <li>✅ Product Management</li>
          <li>✅ Inventory Tracking</li>
          <li>✅ Order Processing</li>
          <li>✅ Real-time Alerts</li>
        </ul>
      </div>
    </div>
  );
};

export default SimpleIndex;
