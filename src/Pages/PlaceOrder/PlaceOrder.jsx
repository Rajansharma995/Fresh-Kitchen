import React, { useContext, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import "./PlaceOrder.css";
import { StoreContext } from '../../Context/StoreContext';
import { foodAssets } from '../../assets/Food/food.assets';
import { DELIVERY_FEE, getDiscount, money } from '../../utils/promo';

const emptyForm = {
  firstName: "", lastName: "", email: "", street: "",
  city: "", state: "", postcode: "", country: "Australia", phone: "",
};

const validate = (data) => {
  const errors = {};
  Object.entries(data).forEach(([key, value]) => {
    if (!value.trim()) errors[key] = "Required";
  });
  if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) errors.email = "Invalid email";
  if (data.postcode && !/^\d{4,6}$/.test(data.postcode.trim())) errors.postcode = "4–6 digits";
  if (data.phone && !/^[+\d][\d\s-]{7,}$/.test(data.phone.trim())) errors.phone = "Invalid phone";
  return errors;
};

const PlaceOrder = () => {
  const { getTotalCartAmount, getTotalCartItems, placeOrder, user, setShowLogin, showToast, loadFoods } = useContext(StoreContext);
  const location = useLocation();
  const promo = location.state?.promo || "";
  const [data, setData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [payment, setPayment] = useState("cod");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Prefill name and email from the signed-in user
  useEffect(() => {
    if (user) {
      const [first = "", ...rest] = user.name.split(" ");
      setData((prev) => ({
        ...prev,
        email: prev.email || user.email,
        firstName: prev.firstName || first,
        lastName: prev.lastName || rest.join(" "),
      }));
    }
  }, [user]);

  const subtotal = getTotalCartAmount();
  const discount = getDiscount(promo, subtotal);
  const total = subtotal - discount + DELIVERY_FEE;

  if (placedOrder) {
    return (
      <div className='order-success'>
        <img src={foodAssets.parcel_icon} alt="" />
        <h2>Order placed!</h2>
        <p>Thanks, {placedOrder.address.firstName}. Your order <b>#{placedOrder.id}</b> for <b>{money(placedOrder.amount)}</b> is being prepared.</p>
        <div className="order-success-actions">
          <Link to='/myorders'><button>View my orders</button></Link>
          <Link to='/'><button className='secondary'>Back to menu</button></Link>
        </div>
      </div>
    );
  }

  // Nothing to check out: send the user back to the cart
  if (getTotalCartItems() === 0) return <Navigate to='/cart' replace />;

  const onChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!user) {
      setShowLogin(true);
      return;
    }
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      // The server re-checks everything and works out the real total
      const order = await placeOrder({
        address: data,
        paymentMethod: payment === "cod" ? "Cash on delivery" : "Card on delivery",
        promoCode: promo,
      });
      setPlacedOrder(order);
      showToast(`Order #${order.id} placed!`);
    } catch (err) {
      setServerError(err.message);
      if (err.status === 409) loadFoods(); // menu changed: refresh it so the cart updates
      if (err.status === 401) setShowLogin(true);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, placeholder, type = "text") => (
    <div className='field'>
      <input name={name} value={data[name]} onChange={onChange} type={type} placeholder={placeholder} className={errors[name] ? 'invalid' : ''} />
      {errors[name] && <span className='field-error'>{errors[name]}</span>}
    </div>
  );

  return (
    <form className='place-order' onSubmit={onSubmit} noValidate>
      <div className="place-order-left">
        <p className='title'>Delivery Information</p>
        <div className="multi-fields">
          {field("firstName", "First name")}
          {field("lastName", "Last name")}
        </div>
        {field("email", "Email address", "email")}
        {field("street", "Street")}
        <div className="multi-fields">
          {field("city", "City")}
          {field("state", "State")}
        </div>
        <div className="multi-fields">
          {field("postcode", "Postcode")}
          {field("country", "Country")}
        </div>
        {field("phone", "Phone", "tel")}
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal ({getTotalCartItems()} items)</p>
              <p>{money(subtotal)}</p>
            </div>
            <hr />
            {discount > 0 && (
              <>
                <div className="cart-total-details discount">
                  <p>Discount ({promo})</p>
                  <p>−{money(discount)}</p>
                </div>
                <hr />
              </>
            )}
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>{money(DELIVERY_FEE)}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>{money(total)}</b>
            </div>
          </div>
          <div className="payment-methods">
            <p className='payment-title'>Payment method</p>
            <label className={payment === "cod" ? "selected" : ""}>
              <input type="radio" name="payment" value="cod" checked={payment === "cod"} onChange={() => setPayment("cod")} />
              Cash on delivery
            </label>
            <label className={payment === "card" ? "selected" : ""}>
              <input type="radio" name="payment" value="card" checked={payment === "card"} onChange={() => setPayment("card")} />
              Card on delivery
            </label>
          </div>
          {serverError && <p className='place-order-error' role="alert">{serverError}</p>}
          <button type='submit' disabled={submitting}>
            {submitting ? "PLACING ORDER..." : user ? "PLACE ORDER" : "SIGN IN TO PLACE ORDER"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
