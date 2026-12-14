import React, { useState } from 'react';
import './LoginPopup.css';
import { foodAssets } from '../../assets/Food/food.assets';
import { useStore } from '../../Context/useStore';

const LoginPopup = () => {
  const { signIn, setShowLogin } = useStore();
  const [currState, setCurrState] = useState("Login");
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const switchMode = (mode) => {
    setCurrState(mode);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currState === "Sign Up" && data.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(data.email)) return setError("Please enter a valid email.");
    if (data.password.length < 8) return setError("Password must be at least 8 characters.");
    if (!agreed) return setError("Please accept the terms to continue.");

    setSubmitting(true);
    try {
      await signIn({ mode: currState, ...data });
      setShowLogin(false);
    } catch (err) {
      setError(err.message); // message comes from the server, e.g. "Incorrect email or password."
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='login-popup' onClick={() => setShowLogin(false)}>
      <form className="login-popup-container" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} noValidate>
        <div className="login-popup-title">
          <h2>{currState}</h2>
          <img onClick={() => setShowLogin(false)} src={foodAssets.cross_icon} alt="Close" />
        </div>
        <div className="login-popup-inputs">
          {currState === "Sign Up" && (
            <input name='name' onChange={onChange} value={data.name} type="text" placeholder='Your name' autoComplete="name" required />
          )}
          <input name='email' onChange={onChange} value={data.email} type="email" placeholder='Your email' autoComplete="email" required />
          <input name='password' onChange={onChange} value={data.password} type="password" placeholder='Password (8+ characters)'
            autoComplete={currState === "Sign Up" ? "new-password" : "current-password"} required />
        </div>
        {error && <p className='login-popup-error' role="alert">{error}</p>}
        <button type='submit' disabled={submitting}>
          {submitting ? "Please wait..." : currState === "Sign Up" ? "Create account" : "Login"}
        </button>
        <div className="login-popup-condition">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} id='terms' />
          <label htmlFor='terms'>By continuing, I agree to the terms of use &amp; privacy policy.</label>
        </div>
        {currState === "Login"
          ? <p>Create a new account? <span onClick={() => switchMode("Sign Up")}>Click here</span></p>
          : <p>Already have an account? <span onClick={() => switchMode("Login")}>Login here</span></p>}
      </form>
    </div>
  );
};

export default LoginPopup;
