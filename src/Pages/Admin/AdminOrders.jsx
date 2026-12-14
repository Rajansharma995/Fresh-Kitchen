import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../Context/useToast';
import { money } from '../../utils/promo';

const STATUSES = ['Food Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];

const AdminOrders = () => {
  const showToast = useToast();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/admin/orders').then((data) => setOrders(data.orders)).catch((err) => setError(err.message));
  }, []);

  useEffect(load, [load]);

  const changeStatus = async (order, status) => {
    const previous = order.status;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
    try {
      await api(`/admin/orders/${order.id}/status`, { method: 'PATCH', body: { status } });
      showToast(`Order #${order.id} is now "${status}".`);
    } catch (err) {
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: previous } : o)));
      showToast(err.message, 'error');
    }
  };

  if (error) return <p className='admin-error'>{error}</p>;
  if (!orders) return <p className='admin-muted'>Loading orders...</p>;

  const shown = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className='admin-toolbar'>
        <label>
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button className='refresh-button' onClick={load}>↻ Refresh</button>
      </div>

      {shown.length === 0 ? (
        <p className='admin-muted'>No orders here yet.</p>
      ) : (
        <div className='admin-orders'>
          {shown.map((order) => (
            <div key={order.id} className='admin-order'>
              <div>
                <p className='admin-order-title'>#{order.id} · {order.customerName}</p>
                <p className='admin-muted small'>{order.customerEmail} · {new Date(order.createdAt).toLocaleString()}</p>
                <p className='admin-order-items'>{order.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</p>
                <p className='admin-muted small'>
                  {order.address.street}, {order.address.city} {order.address.state} {order.address.postcode} · {order.address.phone}
                </p>
              </div>
              <div className='admin-order-side'>
                <p className='admin-order-amount'>{money(order.amount)}</p>
                <p className='admin-muted small'>{order.paymentMethod}</p>
                <select
                  value={order.status}
                  onChange={(e) => changeStatus(order, e.target.value)}
                  className={`status-select status-${order.status.split(' ')[0].toLowerCase()}`}
                  aria-label={`Status of order ${order.id}`}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
