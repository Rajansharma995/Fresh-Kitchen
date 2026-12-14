// Unit tests for pure functions: no database or browser needed.
import { describe, expect, it } from 'vitest';
import { cartCount, cartReducer, cartSubtotal } from '../src/Context/cartReducer';
import { filterFoods, sortFoods } from '../src/utils/sortFoods';
import { DELIVERY_FEE, getDiscount, money } from '../src/utils/promo';
import { validateAddress, validateFood, validateRegistration } from '../server/validate';

const foods = [
  { id: 1, name: 'Greek salad', price: 12, category: 'Salad' },
  { id: 2, name: 'Veg salad', price: 18, category: 'Salad' },
  { id: 3, name: 'Cheese Pasta', price: 12, category: 'Pasta' },
];

describe('cartReducer', () => {
  it('adds, removes and deletes items', () => {
    let cart = {};
    cart = cartReducer(cart, { type: 'add', id: 1 });
    cart = cartReducer(cart, { type: 'add', id: 1 });
    cart = cartReducer(cart, { type: 'add', id: 2 });
    expect(cart).toEqual({ 1: 2, 2: 1 });
    cart = cartReducer(cart, { type: 'remove', id: 1 });
    expect(cart).toEqual({ 1: 1, 2: 1 });
    cart = cartReducer(cart, { type: 'remove', id: 1 });
    expect(cart).toEqual({ 2: 1 }); // removing the last one drops the key
    cart = cartReducer(cart, { type: 'delete', id: 2 });
    expect(cart).toEqual({});
  });

  it('never changes the previous state object', () => {
    const before = { 1: 1 };
    const after = cartReducer(before, { type: 'add', id: 1 });
    expect(before).toEqual({ 1: 1 });
    expect(after).not.toBe(before);
  });

  it('prunes dishes that left the menu', () => {
    expect(cartReducer({ 1: 2, 99: 1 }, { type: 'prune', validIds: [1, 2] })).toEqual({ 1: 2 });
  });

  it('counts items and totals the price', () => {
    const cart = { 1: 2, 2: 1 };
    expect(cartCount(cart)).toBe(3);
    expect(cartSubtotal(cart, foods)).toBe(42);
  });
});

describe('sorting and filtering', () => {
  it('sorts by price both ways and by name', () => {
    expect(sortFoods(foods, 'price-asc').map((f) => f.id)).toEqual([1, 3, 2]);
    expect(sortFoods(foods, 'price-desc').map((f) => f.id)).toEqual([2, 1, 3]);
    expect(sortFoods(foods, 'name').map((f) => f.name)).toEqual(['Cheese Pasta', 'Greek salad', 'Veg salad']);
  });

  it('filters by category and search text', () => {
    expect(filterFoods(foods, { category: 'Pasta' })).toHaveLength(1);
    expect(filterFoods(foods, { search: 'SALAD' })).toHaveLength(2);
    expect(filterFoods(foods, { category: 'Pasta', search: 'salad' })).toHaveLength(0);
  });
});

describe('promo codes', () => {
  it('applies discounts correctly', () => {
    expect(getDiscount('fresh10', 42)).toBe(4.2);
    expect(getDiscount('WELCOME5', 25)).toBe(5);
    expect(getDiscount('WELCOME5', 15)).toBe(0); // under $20
    expect(getDiscount('NOPE', 100)).toBe(0);
    expect(DELIVERY_FEE).toBe(2);
    expect(money(3.5)).toBe('$3.50');
  });
});

describe('server validation', () => {
  it('validates registration', () => {
    expect(validateRegistration({ name: 'Sam', email: 'sam@example.com', password: 'password123' })).toBeNull();
    expect(validateRegistration({ name: 'Sam', email: 'not-an-email', password: 'password123' })).toMatch(/email/);
    expect(validateRegistration({ name: 'Sam', email: 'sam@example.com', password: 'short' })).toMatch(/8/);
  });

  it('validates addresses', () => {
    const address = { firstName: 'A', lastName: 'B', email: 'a@b.co', street: '1 St', city: 'Sydney', state: 'NSW', postcode: '2000', country: 'Australia', phone: '0400' };
    expect(validateAddress(address)).toBeNull();
    expect(validateAddress({ ...address, city: ' ' })).toMatch(/city/);
    expect(validateAddress({ ...address, postcode: '20' })).toMatch(/Postcode/);
  });

  it('validates dishes', () => {
    const dish = { name: 'Soup', price: 9, category: 'Pure Veg', image: '/food/food_1.png' };
    expect(validateFood(dish)).toBeNull();
    expect(validateFood({ ...dish, price: -1 })).toMatch(/Price/);
    expect(validateFood({ ...dish, image: 'javascript:alert(1)' })).toMatch(/Image/);
  });
});
