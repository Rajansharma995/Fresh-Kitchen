import React from 'react';
import { Link } from 'react-router-dom';
import '../../Components/FoodDisplay/FoodDisplay.css';
import '../MyOrders/MyOrders.css';
import { useStore } from '../../Context/useStore';
import FoodItems from '../../Components/FoodItems/FoodItems';

const Favorites = () => {
  const { user, authReady, foods, favorites, setShowLogin } = useStore();
  const saved = foods.filter((food) => favorites.includes(food.id));

  return (
    <div className='my-orders'>
      <h2>My Favourites</h2>
      {!authReady ? (
        <p className='my-orders-empty'>Loading...</p>
      ) : !user ? (
        <p className='my-orders-empty'>
          <button className='link-button' onClick={() => setShowLogin(true)}>Sign in</button> to see your saved dishes.
        </p>
      ) : saved.length === 0 ? (
        <p className='my-orders-empty'>
          No favourites yet. Tap the ♡ on any dish to save it. <Link to='/#explore-menu'>Browse the menu</Link>
        </p>
      ) : (
        <div className='food-display-list'>
          {saved.map((food) => <FoodItems key={food.id} food={food} />)}
        </div>
      )}
    </div>
  );
};

export default Favorites;
