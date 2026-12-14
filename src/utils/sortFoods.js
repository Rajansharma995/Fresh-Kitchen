export const SORT_OPTIONS = {
  recommended: 'Recommended',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name: A to Z',
};

// Returns a new sorted array (never changes the original)
export const sortFoods = (foods, sortBy) => {
  const list = [...foods];
  switch (sortBy) {
    case 'price-asc': return list.sort((a, b) => a.price - b.price || a.id - b.id);
    case 'price-desc': return list.sort((a, b) => b.price - a.price || a.id - b.id);
    case 'name': return list.sort((a, b) => a.name.localeCompare(b.name));
    default: return list.sort((a, b) => a.id - b.id);
  }
};

export const filterFoods = (foods, { category = 'All', search = '' } = {}) => {
  const term = search.trim().toLowerCase();
  return foods.filter((food) =>
    (category === 'All' || food.category === category) &&
    (!term || food.name.toLowerCase().includes(term) || food.category.toLowerCase().includes(term))
  );
};
