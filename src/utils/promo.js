// Demo promo codes. Each returns the discount for a given subtotal.
export const PROMO_CODES = {
  FRESH10: { label: "10% off", discount: (subtotal) => Math.round(subtotal * 0.1 * 100) / 100 },
  WELCOME5: { label: "$5 off orders over $20", discount: (subtotal) => (subtotal >= 20 ? 5 : 0) },
};

export const getDiscount = (code, subtotal) => {
  const promo = code && PROMO_CODES[code.toUpperCase()];
  return promo ? promo.discount(subtotal) : 0;
};

export const money = (n) => `$${n.toFixed(2)}`;
