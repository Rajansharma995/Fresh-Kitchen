import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import './MyOrders.css';
import { StoreContext } from '../../Context/StoreContext';
import { foodAssets } from '../../assets/Food/food.assets';
import { money } from '../../utils/promo';

const MyOrders = () => {
  const { orders, user } = useContext(StoreContext);
  const myOrders = user ? orders.filter((order) => order.address.userEmail === user.email) : [];

  return (
    <div className='my-orders'>
      <h2>My Orders</h2>
      {!user ? (
        <p className='my-orders-empty'>Sign in to see your orders.</p>
      ) : myOrders.length === 0 ? (
        <p className='my-orders-empty'>No orders yet. <Link to='/#explore-menu'>Start ordering</Link></p>
      ) : (
        <div className="my-orders-list">
          {myOrders.map((order) => (
            <div key={order.id} className="my-orders-order">
              <img src={foodAssets.parcel_icon} alt="" />
              <div>
                <p className='order-items'>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p>
                <p className='order-meta'>#{order.id} · {new Date(order.date).toLocaleString()} · {order.address.payment}</p>
              </div>
              <p className='order-amount'>{money(order.amount)}</p>
              <p>Items: {order.items.reduce((n, item) => n + item.quantity, 0)}</p>
              <p className='order-status'><span>&#x25cf;</span> {order.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
