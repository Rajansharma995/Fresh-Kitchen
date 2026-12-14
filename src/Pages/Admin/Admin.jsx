import React, { useState } from 'react';
import './Admin.css';
import { useStore } from '../../Context/useStore';
import AdminDashboard from './AdminDashboard';
import AdminOrders from './AdminOrders';
import AdminDishes from './AdminDishes';

const TABS = { dashboard: 'Dashboard', orders: 'Orders', dishes: 'Dishes' };

// The page itself only checks the role for display.
// The real protection is on the server: every /api/admin route checks the token's role.
const Admin = () => {
  const { user, authReady, setShowLogin } = useStore();
  const [tab, setTab] = useState('dashboard');

  if (!authReady) return <div className='admin'><p className='admin-muted'>Loading...</p></div>;
  if (!user) {
    return (
      <div className='admin'>
        <h2>Admin panel</h2>
        <p className='admin-muted'>
          <button className='link-button' onClick={() => setShowLogin(true)}>Sign in</button> with an admin account.
        </p>
      </div>
    );
  }
  if (user.role !== 'admin') {
    return <div className='admin'><h2>Admin panel</h2><p className='admin-muted'>This page is for admins only.</p></div>;
  }

  return (
    <div className='admin'>
      <h2>Admin panel</h2>
      <div className='admin-tabs' role='tablist'>
        {Object.entries(TABS).map(([key, label]) => (
          <button key={key} role='tab' aria-selected={tab === key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'dashboard' && <AdminDashboard onOpenOrders={() => setTab('orders')} />}
      {tab === 'orders' && <AdminOrders />}
      {tab === 'dishes' && <AdminDishes />}
    </div>
  );
};

export default Admin;
