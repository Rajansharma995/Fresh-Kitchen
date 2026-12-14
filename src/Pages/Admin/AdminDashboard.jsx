import React, { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { money } from '../../utils/promo';

const AdminDashboard = ({ onOpenOrders }) => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats').then((data) => setStats(data.stats)).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className='admin-error'>{error}</p>;
  if (!stats) return <p className='admin-muted'>Loading stats...</p>;

  const cards = [
    { label: 'Revenue', value: money(stats.revenue), note: 'excluding cancelled orders' },
    { label: 'Total orders', value: stats.totalOrders },
    { label: 'Open orders', value: stats.openOrders, note: 'processing or out for delivery', action: onOpenOrders },
    { label: 'Customers', value: stats.customers },
    { label: 'Dishes on the menu', value: stats.dishes },
  ];

  return (
    <div className='admin-stats'>
      {cards.map((card) => (
        <div key={card.label} className='admin-stat'>
          <p className='admin-stat-label'>{card.label}</p>
          <p className='admin-stat-value'>{card.value}</p>
          {card.note && <p className='admin-stat-note'>{card.note}</p>}
          {card.action && <button className='link-button' onClick={card.action}>View orders →</button>}
        </div>
      ))}
    </div>
  );
};

export default AdminDashboard;
