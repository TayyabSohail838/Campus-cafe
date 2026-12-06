// The bill rules, shared by My Cart, Checkout and Order Confirmed.
export const DELIVERY_FEE = 40; // delivery to a campus department or hostel
export const TAX_RATE = 0.05; // 5% taxes and charges
export const COUPON_CODE = 'CHAI10'; // gives 10% off the subtotal

// Works out the whole bill from the cart's subtotal.
export function getBill(subtotal, hasCoupon) {
  const discount = hasCoupon ? Math.round(subtotal * 0.1) : 0;
  const taxes = Math.round((subtotal - discount) * TAX_RATE);
  const total = subtotal - discount + DELIVERY_FEE + taxes;
  return { subtotal, discount, deliveryFee: DELIVERY_FEE, taxes, total };
}
