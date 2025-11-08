export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  // Default Laravel Sail exposes on http://localhost by default
  "http://localhost";

export const MAX_TOPPINGS = 4;

export const PRICES = {
  baseCustom: 10,
  topping: 1,
} as const;

