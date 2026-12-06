import checkoutData from "../../configs/checkout.json";

// Define Checkout Settings Structure
interface PaymentMethod {
  id: string;
  name: string;
  enabled: boolean;
  icon: string;
}

export interface CheckoutSettings {
  paymentMethods: PaymentMethod[];
}

// Default Fallback
const defaultCheckoutSettings: CheckoutSettings = {
  paymentMethods: [
    { id: "paypal", name: "PayPal", enabled: true, icon: "/payments/paypal.png" },
    { id: "stripe", name: "Stripe", enabled: false, icon: "/payments/stripe.png" },
  ],
};

// Fetch Checkout Settings
// Now using direct import for compatibility with Vercel, Cloudflare, and Netlify
export const getCheckoutSettings = (): CheckoutSettings => {
  return checkoutData as CheckoutSettings;
};

// True only when the payment method exists in configs/checkout.json and is enabled
export const isPaymentMethodEnabled = (id: string): boolean => {
  return getCheckoutSettings().paymentMethods.some((m) => m.id === id && m.enabled);
};
