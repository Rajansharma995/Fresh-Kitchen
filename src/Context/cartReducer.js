// The cart is an object of { [foodId]: quantity }.
// A reducer keeps every way the cart can change in one pure, testable function.
export const cartReducer = (state, action) => {
  switch (action.type) {
    case 'add': {
      return { ...state, [action.id]: (state[action.id] || 0) + 1 };
    }
    case 'remove': {
      const qty = state[action.id] || 0;
      if (qty <= 1) {
        const { [action.id]: _removed, ...rest } = state; // eslint-disable-line no-unused-vars
        return rest;
      }
      return { ...state, [action.id]: qty - 1 };
    }
    case 'delete': {
      const { [action.id]: _removed, ...rest } = state; // eslint-disable-line no-unused-vars
      return rest;
    }
    case 'clear':
      return {};
    case 'prune': {
      // Drop dishes that no longer exist on the menu
      const valid = new Set(action.validIds.map(String));
      return Object.fromEntries(Object.entries(state).filter(([id]) => valid.has(id)));
    }
    default:
      return state;
  }
};

export const cartCount = (cart) => Object.values(cart).reduce((sum, qty) => sum + qty, 0);

export const cartSubtotal = (cart, foods) =>
  Object.entries(cart).reduce((sum, [id, qty]) => {
    const food = foods.find((f) => String(f.id) === id);
    return food ? sum + food.price * qty : sum;
  }, 0);
