import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import "./Cart.css";
import { StoreContext } from '../../Context/StoreContext';
import { foodAssets } from '../../assets/Food/food.assets';
import { DELIVERY_FEE, PROMO_CODES, getDiscount, money } from '../../utils/promo';

const Cart = () => {
  const { cartItems, foods, foodsStatus, addToCart, removeFromCart, deleteFromCart, getTotalCartAmount } = useContext(StoreContext);
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState("");
  const [promoMsg, setPromoMsg] = useState("");

  const itemsInCart = foods.filter((item) => cartItems[item.id] > 0);
  const subtotal = getTotalCartAmount();
  const discount = getDiscount(promo, subtotal);
  const delivery = subtotal === 0 ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;

  const applyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setPromo(code);
      setPromoMsg(`Code ${code} applied: ${PROMO_CODES[code].label}.`);
    } else {
      setPromo("");
      setPromoMsg("That promo code isn't valid.");
    }
  };

  if (foodsStatus === 'loading' && Object.keys(cartItems).length > 0) {
    return <div className='cart cart-empty'><p>Loading your cart...</p></div>;
  }

  if (itemsInCart.length === 0) {
    return (
      <div className='cart cart-empty'>
        <img src={foodAssets.basket_icon} alt="" />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven&apos;t added anything yet.</p>
        <Link to='/#explore-menu'><button>Browse the menu</button></Link>
      </div>
    );
  }

  return (
    <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br />
        <hr />
        {itemsInCart.map((item) => (
          <div key={item.id}>
            <div className="cart-items-title cart-items-item">
              <Link to={`/food/${item.id}`}><img src={item.image} alt={item.name} /></Link>
              <Link to={`/food/${item.id}`}><p>{item.name}</p></Link>
              <p>{money(item.price)}</p>
              <div className='cart-qty'>
                <button onClick={() => removeFromCart(item.id)} aria-label="Remove one">−</button>
                <span>{cartItems[item.id]}</span>
                <button onClick={() => addToCart(item.id)} aria-label="Add one">+</button>
              </div>
              <p>{money(item.price * cartItems[item.id])}</p>
              <p className='cross' onClick={() => deleteFromCart(item.id)} title="Remove item">×</p>
            </div>
            <hr />
          </div>
        ))}
      </div>
      <div className="cart-bottom">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>{money(subtotal)}</p>
            </div>
            <hr />
            {discount > 0 && (
              <>
                <div className="cart-total-details discount">
                  <p>Discount ({promo})</p>
                  <p>−{money(discount)}</p>
                </div>
                <hr />
              </>
            )}
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>{money(delivery)}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>{money(total)}</b>
            </div>
          </div>
          <button onClick={() => navigate('/order', { state: { promo } })}>PROCEED TO CHECKOUT</button>
        </div>
        <div className="cart-promocode">
          <p>If you have a promo code, enter it here</p>
          <form className='cart-promocode-input' onSubmit={applyPromo}>
            <input type="text" placeholder='Promo code' value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
            <button type='submit'>Submit</button>
          </form>
          {promoMsg && <p className={`promo-msg ${promo ? 'ok' : 'bad'}`}>{promoMsg}</p>}
          <p className='promo-hint'>Try FRESH10 or WELCOME5</p>
        </div>
      </div>
    </div>
  );
};

export default Cart;
