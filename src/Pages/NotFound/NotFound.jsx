import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div style={{ textAlign: 'center', margin: '100px 0', color: '#555' }}>
    <h2 style={{ fontSize: 40, color: '#222' }}>404</h2>
    <p style={{ margin: '12px 0 24px' }}>We couldn&apos;t find that page.</p>
    <Link to='/' style={{ color: 'tomato', fontWeight: 500 }}>Back to the menu</Link>
  </div>
);

export default NotFound;
