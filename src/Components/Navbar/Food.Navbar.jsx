import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Food.Navbar.css';
import { foodAssets } from '../../assets/Food/food.assets';
import { StoreContext } from '../../Context/StoreContext';
import HeartIcon from './HeartIcon';

const Navbar = () => {
  const [menu, setMenu] = useState("home");
  const [showSearch, setShowSearch] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const { getTotalCartItems, searchTerm, setSearchTerm, user, logout: signOut, setShowLogin } = useContext(StoreContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const searchRef = useRef(null);
  const cartCount = getTotalCartItems();

  useEffect(() => {
    if (showSearch) searchRef.current?.focus();
  }, [showSearch]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    if (pathname !== '/') navigate('/#food-display');
  };

  const logout = () => {
    signOut();
    setShowDropdown(false);
    navigate('/');
  };

  const go = (path) => {
    setShowDropdown(false);
    navigate(path);
  };

  return (
    <div className='navbar'>
      <Link to='/' onClick={() => setMenu('home')}>
        <img src={foodAssets.logo} alt="Fresh Kitchen" className='logo' />
      </Link>
      <ul className='navbar-menu'>
        <Link to='/' onClick={() => setMenu('home')} className={menu === "home" ? "active" : ""}>Home</Link>
        <Link to='/#explore-menu' onClick={() => setMenu('menu')} className={menu === "menu" ? "active" : ""}>Menu</Link>
        <Link to='/#app-download' onClick={() => setMenu('mobile-app')} className={menu === "mobile-app" ? "active" : ""}>Mobile-App</Link>
        <a href='#footer' onClick={() => setMenu('contact-us')} className={menu === "contact-us" ? "active" : ""}>Contact Us</a>
      </ul>
      <div className="navbar-right">
        <div className={`navbar-search ${showSearch ? 'open' : ''}`}>
          {showSearch && (
            <input
              ref={searchRef}
              type="text"
              placeholder="Search dishes..."
              value={searchTerm}
              onChange={handleSearch}
              onBlur={() => !searchTerm && setShowSearch(false)}
            />
          )}
          <img
            src={foodAssets.search_icon}
            alt="Search"
            className='search-icon'
            onClick={() => setShowSearch((prev) => !prev)}
          />
        </div>
        <div className="navbar-search_icon">
          <Link to='/cart' aria-label="Cart"><img src={foodAssets.basket_icon} alt="Cart" /></Link>
          {cartCount > 0 && <div className="dot">{cartCount}</div>}
        </div>
        {!user ? (
          <button onClick={() => setShowLogin(true)}>Sign In</button>
        ) : (
          <div className='navbar-profile' onMouseLeave={() => setShowDropdown(false)}>
            <img src={foodAssets.profile_icon} alt="Profile" onClick={() => setShowDropdown((prev) => !prev)} onMouseEnter={() => setShowDropdown(true)} />
            {showDropdown && (
              <ul className="nav-profile-dropdown">
                <li className='dropdown-name'>Hi, {user.name.split(' ')[0]}</li>
                <hr />
                <li onClick={() => go('/myorders')}>
                  <img src={foodAssets.bag_icon} alt="" /><p>Orders</p>
                </li>
                <hr />
                <li onClick={() => go('/favorites')}>
                  <HeartIcon /><p>Favourites</p>
                </li>
                <hr />
                {user.role === 'admin' && (
                  <>
                    <li onClick={() => go('/admin')}>
                      <span className='dropdown-admin-icon'>⚙</span><p>Admin panel</p>
                    </li>
                    <hr />
                  </>
                )}
                <li onClick={logout}>
                  <img src={foodAssets.logout_icon} alt="" /><p>Logout</p>
                </li>
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
