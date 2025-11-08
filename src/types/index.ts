export type Topping = {
  id: string;
  name: string;
  price: number; // in GBP
};

export type Pizza = {
  id: string;
  name: string;
  price: number; // base price in GBP
  toppingsIncluded?: string[]; // ids of toppings included in predefined pizzas
};

export type MenuResponse = {
  pizzas: Pizza[];
  toppings: Topping[];
};

export type PaymentMethod = "card" | "paypal";

export type OrderPayload = {
  type: "predefined" | "custom";
  pizza: string; // pizza id or name
  toppings: string[]; // topping ids or names
  paymentMethod: PaymentMethod;
  // Customer details (required by backend)
  name: string;
  address: string;
  contactNumber: string;
  // Client-side info (not sent to backend)
  total: number;
  notes?: string;
  placedAt: string; // ISO timestamp
};

