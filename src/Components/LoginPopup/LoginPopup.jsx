import React, { useContext, useState } from 'react';
import './LoginPopup.css';
import { foodAssets } from '../../assets/Food/food.assets';
import { StoreContext } from '../../Context/StoreContext';

// Front-end only sign-in: it remembers the user's name and email in the browser.
// Swap handleSubmit for a call to your backend when you add one.
const LoginPopup = ({ setShowLogin }) => {
  const { setUser } = useContext(StoreContext);
  const [currState, setCurrState] = useState("Login");
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(data.email)) return setError("Please enter a valid email.");
    if (data.password.length < 8) return setError("Password must be at least 8 characters.");
    if (!agreed) return setError("Please accept the terms to continue.");
    const name = currState === "Sign Up" ? data.name.trim() : data.email.split("@")[0];
    setUser({ name: name || "Guest", email: data.email });
    setShowLogin(false);
  };

  return (
    <div className='login-popup' onClick={() => setShowLogin(false)}>
      <form className="login-popup-container" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
        <div className="login-popup-title">
          <h2>{currState}</h2>
          <img onClick={() => setShowLogin(false)} src={foodAssets.cross_icon} alt="Close" />
        </div>
        <div className="login-popup-inputs">
          {currState === "Sign Up" && (
            <input name='name' onChange={onChange} value={data.name} type="text" placeholder='Your name' required />
          )}
          <input name='email' onChange={onChange} value={data.email} type="email" placeholder='Your email' required />
          <input name='password' onChange={onChange} value={data.password} type="password" placeholder='Password' required />
        </div>
        {error && <p className='login-popup-error'>{error}</p>}
        <button type='submit'>{currState === "Sign Up" ? "Create account" : "Login"}</button>
        <div className="login-popup-condition">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} id='terms' />
          <label htmlFor='terms'>By continuing, I agree to the terms of use &amp; privacy policy.</label>
        </div>
        {currState === "Login"
          ? <p>Create a new account? <span onClick={() => setCurrState("Sign Up")}>Click here</span></p>
          : <p>Already have an account? <span onClick={() => setCurrState("Login")}>Login here</span></p>}
      </form>
    </div>
  );
};

export default LoginPopup;
