import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';
import { foodAssets } from '../../assets/Food/food.assets';

const Footer = () => {
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
          <img src={foodAssets.logo} alt="Fresh Kitchen" className='footer-logo' />
          <p>Fresh Kitchen brings fresh, healthy and tasty meals from local kitchens straight to your door. Pick a dish, add it to your cart and we will handle the rest.</p>
          <div className="footer-social-icons">
            <img src={foodAssets.facebook_icon} alt="Facebook" />
            <img src={foodAssets.twitter_icon} alt="Twitter" />
            <img src={foodAssets.linkedin_icon} alt="LinkedIn" />
          </div>
        </div>
        <div className="footer-content-center">
          <h2>COMPANY</h2>
          <ul>
            <li><Link to='/'>Home</Link></li>
            <li><Link to='/#explore-menu'>Menu</Link></li>
            <li><Link to='/cart'>Cart</Link></li>
            <li><Link to='/myorders'>My Orders</Link></li>
          </ul>
        </div>
        <div className="footer-content-right">
          <h2>GET IN TOUCH</h2>
          <ul>
            <li>+61 2 0000 0000</li>
            <li>contact@freshkitchen.example</li>
          </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">© {new Date().getFullYear()} Fresh Kitchen. All rights reserved.</p>
    </div>
  );
};

export default Footer;
