import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './MyOrders.css';
import { useStore } from '../../Context/useStore';
import { foodAssets } from '../../assets/Food/food.assets';
import { money } from '../../utils/promo';

const STEPS = ['Food Processing', 'Out for Delivery', 'Delivered'];

// Shows how far along an order is: Processing → Out for delivery → Delivered
const StatusTimeline = ({ status }) => {
  if (status === 'Cancelled') return <p className='order-cancelled'>This order was cancelled.</p>;
  const current = STEPS.indexOf(status);
  return (
    <ol className='order-timeline' aria-label={`Order status: ${status}`}>
      {STEPS.map((step, i) => (
        <li key={step} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <span className='dot' />
          <span className='label'>{step}</span>
        </li>
      ))}
    </ol>
  );
};

const MyOrders = () => {
  const { user, authReady, fetchMyOrders, setShowLogin } = useStore();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setOrders(await fetchMyOrders());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [fetchMyOrders]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (!authReady) return <div className='my-orders'><p className='my-orders-empty'>Loading...</p></div>;

  if (!user) {
    return (
      <div className='my-orders'>
        <h2>My Orders</h2>
        <p className='my-orders-empty'>
          <button className='link-button' onClick={() => setShowLogin(true)}>Sign in</button> to see your orders.
        </p>
      </div>
    );
  }

  return (
    <div className='my-orders'>
      <div className='my-orders-header'>
        <h2>My Orders</h2>
        <button className='refresh-button' onClick={load} disabled={status === 'loading'}>
          {status === 'loading' ? 'Refreshing...' : '↻ Refresh status'}
        </button>
      </div>

      {status === 'error' && <p className='my-orders-empty'>Couldn&apos;t load your orders. <button className='link-button' onClick={load}>Try again</button></p>}
      {status === 'ready' && orders.length === 0 && (
        <p className='my-orders-empty'>No orders yet. <Link to='/#explore-menu'>Start ordering</Link></p>
      )}

      <div className="my-orders-list">
        {orders.map((order) => (
          <div key={order.id} className="my-orders-order">
            <div className='order-top'>
              <img src={foodAssets.parcel_icon} alt="" />
              <div className='order-summary'>
                <p className='order-items'>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p>
                <p className='order-meta'>
                  Order #{order.id} · {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod}
                  {order.promoCode && ` · ${order.promoCode}`}
                </p>
              </div>
              <p className='order-amount'>{money(order.amount)}</p>
            </div>
            <StatusTimeline status={order.status} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
