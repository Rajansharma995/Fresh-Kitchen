import React, { useContext } from 'react';
import "./FoodItems.css";
import { foodAssets } from "../../assets/Food/food.assets";
import { StoreContext } from '../../Context/StoreContext';

const FoodItems = ({ id, name, price, description, image }) => {
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);
  const itemCount = cartItems[id] || 0;

  return (
    <div className='food-item'>
      <div className="food-item-img-container">
        <img className='food-item-image' src={image} alt={name} />
        {!itemCount ? (
          <img className='add' onClick={() => addToCart(id)} src={foodAssets.add_icon_white} alt='Add to cart' />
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
          <p>{name}</p>
          <img src={foodAssets.rating_starts} alt="Rating" />
        </div>
        <p className='food-item-desc'>{description}</p>
        <p className='food-item-price'>${price}</p>
      </div>
    </div>
  );
};

export default FoodItems;
