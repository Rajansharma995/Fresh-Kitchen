import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useStore } from '../../Context/useStore';
import { menu_list } from '../../assets/Food/food.assets';
import { money } from '../../utils/promo';

const CATEGORIES = menu_list.map((m) => m.menu_name);
const emptyDish = { name: '', description: '', price: '', category: CATEGORIES[0], image: '/food/food_1.png', available: true };

const DishForm = ({ initial, onCancel, onSaved }) => {
  const { showToast } = useStore();
  const [form, setForm] = useState({ ...initial, price: String(initial.price) });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const price = Number(form.price);
    if (!form.name.trim()) return setError('Name is required.');
    if (!form.price || Number.isNaN(price) || price < 0) return setError('Enter a valid price.');
    setSaving(true);
    try {
      const body = { ...form, price };
      const data = initial.id
        ? await api(`/admin/foods/${initial.id}`, { method: 'PUT', body })
        : await api('/admin/foods', { method: 'POST', body });
      showToast(initial.id ? `Saved ${data.food.name}.` : `Added ${data.food.name} to the menu.`);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='login-popup' onClick={onCancel}>
      <form className='admin-dish-form' onSubmit={submit} onClick={(e) => e.stopPropagation()} noValidate>
        <h3>{initial.id ? `Edit ${initial.name}` : 'Add a dish'}</h3>
        <label>Name<input value={form.name} onChange={set('name')} maxLength={80} /></label>
        <label>Description<textarea value={form.description} onChange={set('description')} rows={3} maxLength={500} /></label>
        <div className='admin-form-row'>
          <label>Price ($)<input type='number' min='0' step='0.5' value={form.price} onChange={set('price')} /></label>
          <label>Category
            <select value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <label>Image URL
          <input value={form.image} onChange={set('image')} placeholder='/food/food_1.png or https://...' />
        </label>
        <div className='admin-image-preview'>
          <img src={form.image} alt='' onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
            onLoad={(e) => { e.currentTarget.style.visibility = 'visible'; }} />
          <span className='admin-muted small'>Tip: use a /food/food_1.png … /food/food_32.png image, or paste an https:// image link.</span>
        </div>
        <label className='admin-checkbox'>
          <input type='checkbox' checked={form.available} onChange={set('available')} /> Show on the menu
        </label>
        {error && <p className='admin-error' role='alert'>{error}</p>}
        <div className='admin-form-actions'>
          <button type='button' className='secondary' onClick={onCancel}>Cancel</button>
          <button type='submit' disabled={saving}>{saving ? 'Saving...' : 'Save dish'}</button>
        </div>
      </form>
    </div>
  );
};

const AdminDishes = () => {
  const { loadFoods, showToast } = useStore();
  const [dishes, setDishes] = useState(null);
  const [editing, setEditing] = useState(null); // dish being edited, or emptyDish when adding
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/admin/foods').then((data) => setDishes(data.foods)).catch((err) => setError(err.message));
  }, []);

  useEffect(load, [load]);

  const afterChange = () => {
    setEditing(null);
    load();
    loadFoods(); // refresh the customer menu too
  };

  const remove = async (dish) => {
    if (!window.confirm(`Delete "${dish.name}"? Past orders keep their copy, but this can't be undone.`)) return;
    try {
      await api(`/admin/foods/${dish.id}`, { method: 'DELETE' });
      showToast(`Deleted ${dish.name}.`);
      afterChange();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (error) return <p className='admin-error'>{error}</p>;
  if (!dishes) return <p className='admin-muted'>Loading dishes...</p>;

  return (
    <div>
      <div className='admin-toolbar'>
        <p className='admin-muted'>{dishes.length} dishes · {dishes.filter((d) => !d.available).length} hidden</p>
        <button className='admin-primary' onClick={() => setEditing(emptyDish)}>+ Add dish</button>
      </div>
      <div className='admin-dishes'>
        {dishes.map((dish) => (
          <div key={dish.id} className={`admin-dish ${dish.available ? '' : 'hidden-dish'}`}>
            <img src={dish.image} alt='' />
            <div className='admin-dish-info'>
              <p className='admin-order-title'>{dish.name}</p>
              <p className='admin-muted small'>{dish.category} · {money(dish.price)}{!dish.available && ' · Hidden'}</p>
            </div>
            <div className='admin-dish-actions'>
              <button onClick={() => setEditing(dish)}>Edit</button>
              <button className='danger' onClick={() => remove(dish)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      {editing && <DishForm initial={editing} onCancel={() => setEditing(null)} onSaved={afterChange} />}
    </div>
  );
};

export default AdminDishes;
