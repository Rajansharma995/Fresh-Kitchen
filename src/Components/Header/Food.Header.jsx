import React from 'react';
import "./Food.Header.css";
import { foodAssets } from '../../assets/Food/food.assets';

const Header = () => {
  return (
    <div className='header' style={{ backgroundImage: `url(${foodAssets.header_img})` }}>
      <div className="header-content">
        <h2>Order Your Favourite Food Here</h2>
        <p>Choose from a diverse menu of tasty, healthy dishes. Our mission is to satisfy your cravings with a kitchen right on your device.</p>
        <a href='#explore-menu'><button>View Menu</button></a>
      </div>
    </div>
  );
};

export default Header;
