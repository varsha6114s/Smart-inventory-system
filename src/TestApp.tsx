import React from 'react';

const TestApp = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: 'blue', fontSize: '2rem' }}>Smart Inventory System - Test</h1>
      <p style={{ color: 'green', fontSize: '1.2rem' }}>If you can see this, React is working!</p>
      <div style={{ marginTop: '20px', padding: '20px', backgroundColor: 'white', borderRadius: '8px' }}>
        <h2>System Status:</h2>
        <ul>
          <li>✅ React is rendering</li>
          <li>✅ TypeScript is working</li>
          <li>✅ Vite dev server is running</li>
        </ul>
      </div>
    </div>
  );
};

export default TestApp;
