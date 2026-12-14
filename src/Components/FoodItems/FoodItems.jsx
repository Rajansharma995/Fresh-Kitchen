import React from 'react';
import { Link } from 'react-router-dom';
import "./FoodItems.css";
import { foodAssets } from "../../assets/Food/food.assets";
import { useStore } from '../../Context/useStore';
import HeartButton from '../HeartButton/HeartButton';
import { money } from '../../utils/promo';

const FoodItems = ({ food }) => {
  const { cartItems, addToCart, removeFromCart, showToast } = useStore();
  const { id, name, price, description, image } = food;
  const itemCount = cartItems[id] || 0;

  const addFirst = () => {
    addToCart(id);
    showToast(`Added ${name} to your cart.`);
  };

  return (
    <div className='food-item'>
      <div className="food-item-img-container">
        <Link to={`/food/${id}`} aria-label={`View ${name}`}>
          <img className='food-item-image' src={image} alt={name} loading="lazy" />
        </Link>
        <HeartButton food={food} className='food-item-heart' />
        {!itemCount ? (
          <img className='add' onClick={addFirst} src={foodAssets.add_icon_white} alt={`Add ${name} to cart`} />
        ) : (
          <div className='food-item-counter'>
            <img onClick={() => removeFromCart(id)} src={foodAssets.remove_icon_red} alt="Remove one" />
            <p>{itemCount}</p>
            <img onClick={() => addToCart(id)} src={foodAssets.add_icon_green} alt="Add one" />
          </div>
        )}
      </div>
      <div className="food-item-info">
        <div className="food-item-name-rating">
          <Link to={`/food/${id}`}><p>{name}</p></Link>
          <img src={foodAssets.rating_starts} alt="Rating" />
        </div>
        <p className='food-item-desc'>{description}</p>
        <p className='food-item-price'>{money(price)}</p>
      </div>
    </div>
  );
};

export default FoodItems;
