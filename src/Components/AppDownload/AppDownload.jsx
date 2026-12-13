import React from 'react';
import './AppDownload.css';
import { foodAssets } from '../../assets/Food/food.assets';

const AppDownload = () => {
  return (
    <div className='app-download' id='app-download'>
      <p>For a Better Experience Download <br /> the Fresh Kitchen App</p>
      <div className="app-download-platforms">
        <img src={foodAssets.play_store} alt="Get it on Google Play" />
        <img src={foodAssets.app_store} alt="Download on the App Store" />
      </div>
    </div>
  );
};

export default AppDownload;
