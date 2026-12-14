import React from 'react';
import { Link, useParams } from 'react-router-dom';
import './FoodDetail.css';
import { useFood, useStore } from '../../Context/useStore';
import HeartButton from '../../Components/HeartButton/HeartButton';
import FoodItems from '../../Components/FoodItems/FoodItems';
import { money } from '../../utils/promo';

const FoodDetail = () => {
  const { id } = useParams(); // the :id part of /food/:id
  const food = useFood(id);
  const { foods, foodsStatus, cartItems, addToCart, removeFromCart, showToast } = useStore();

  if (foodsStatus === 'loading') return <div className='food-detail'><p className='food-detail-message'>Loading...</p></div>;

  if (!food) {
    return (
      <div className='food-detail'>
        <p className='food-detail-message'>Sorry, we couldn&apos;t find that dish.</p>
        <Link to='/#explore-menu' className='food-detail-back'>← Back to the menu</Link>
      </div>
    );
  }

  const qty = cartItems[food.id] || 0;
  const related = foods.filter((f) => f.category === food.category && f.id !== food.id).slice(0, 4);

  return (
    <div className='food-detail'>
      <Link to='/#explore-menu' className='food-detail-back'>← Back to the menu</Link>
      <div className='food-detail-main'>
        <div className='food-detail-image'>
          <img src={food.image} alt={food.name} />
          <HeartButton food={food} size={26} className='food-detail-heart' />
        </div>
        <div className='food-detail-info'>
          <span className='food-detail-category'>{food.category}</span>
          <h1>{food.name}</h1>
          <p className='food-detail-price'>{money(food.price)}</p>
          <p className='food-detail-desc'>{food.description}</p>
          {qty === 0 ? (
            <button className='food-detail-add' onClick={() => { addToCart(food.id); showToast(`Added ${food.name} to your cart.`); }}>
              Add to cart
            </button>
          ) : (
            <div className='food-detail-qty'>
              <button onClick={() => removeFromCart(food.id)} aria-label='Remove one'>−</button>
              <span>{qty} in cart</span>
              <button onClick={() => addToCart(food.id)} aria-label='Add one'>+</button>
              <Link to='/cart' className='food-detail-cart-link'>Go to cart →</Link>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className='food-detail-related'>
          <h2>More {food.category}</h2>
          <div className='food-display-list'>
            {related.map((f) => <FoodItems key={f.id} food={f} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodDetail;
