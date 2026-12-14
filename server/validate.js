// Tiny validation helpers. Each returns an error message, or null when the value is fine.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ORDER_STATUSES = ['Food Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];

export const isPositiveInt = (value) => Number.isInteger(value) && value > 0;

export const validateRegistration = ({ name, email, password } = {}) => {
  if (typeof name !== 'string' || name.trim().length < 2) return 'Please enter your name.';
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) return 'Please enter a valid email.';
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters.';
  return null;
};

const ADDRESS_FIELDS = ['firstName', 'lastName', 'email', 'street', 'city', 'state', 'postcode', 'country', 'phone'];

export const validateAddress = (address) => {
  if (!address || typeof address !== 'object') return 'Delivery address is required.';
  for (const field of ADDRESS_FIELDS) {
    if (typeof address[field] !== 'string' || !address[field].trim()) return `Address field "${field}" is required.`;
    if (address[field].length > 200) return `Address field "${field}" is too long.`;
  }
  if (!EMAIL_RE.test(address.email.trim())) return 'Please enter a valid email.';
  if (!/^\d{4,6}$/.test(address.postcode.trim())) return 'Postcode must be 4–6 digits.';
  return null;
};

// Keep only the expected address fields (drops anything extra the client sent).
export const cleanAddress = (address) =>
  Object.fromEntries(ADDRESS_FIELDS.map((field) => [field, address[field].trim()]));

export const validateFood = ({ name, description = '', price, category, image } = {}) => {
  if (typeof name !== 'string' || !name.trim()) return 'Name is required.';
  if (typeof description !== 'string' || description.length > 500) return 'Description must be under 500 characters.';
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > 1000) return 'Price must be between 0 and 1000.';
  if (typeof category !== 'string' || !category.trim()) return 'Category is required.';
  if (typeof image !== 'string' || !/^(\/|https:\/\/)/.test(image)) return 'Image must be a /path or an https:// URL.';
  return null;
};
