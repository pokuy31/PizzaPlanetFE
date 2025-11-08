import axios from "axios";
import { API_BASE_URL, MAX_TOPPINGS } from "@/constants/config";
import type { MenuResponse, OrderPayload } from "@/types";
import { toSlugId, toTitleCase, normalizeToApiSlug } from "@/utils/strings";



/**
 * Try to parse an array-shaped menu: { pizzas: [...], toppings: [...] }.
 * Returns null if the shape doesn't match.
 */
function parseArrayShapedMenu(root: any): MenuResponse | null {
  const pizzasSrc = root?.pizzas ?? root?.menu?.pizzas;
  const toppingsSrc = root?.toppings ?? root?.menu?.toppings;
  if (!Array.isArray(pizzasSrc) || !Array.isArray(toppingsSrc)) return null;

  const pizzas = pizzasSrc.map((p: any) => ({
    id: toSlugId(p.id ?? p.slug ?? p.name),
    name: String(p.name ?? p.title ?? p.id ?? "Pizza"),
    price: Number(p.price ?? p.basePrice ?? 0),
    toppingsIncluded: Array.isArray(p.toppingsIncluded)
      ? p.toppingsIncluded
      : Array.isArray(p.toppings)
        ? p.toppings.map((t: any) => String(t.id ?? t.name))
        : [],
  }));

  const defaultToppingPrice = Number(root?.rules?.custom?.topping_price ?? 1);
  const toppings = toppingsSrc.map((t: any) => ({
    id: toSlugId(t.id ?? t.slug ?? t.name),
    name: String(t.name ?? t.title ?? t.id ?? "Topping"),
    price: Number(t.price ?? t.unitPrice ?? defaultToppingPrice),
  }));

  if (pizzas.length && toppings.length) return { pizzas, toppings };
  return null;
}

/**
 * Try to parse an object-shaped menu:
 * { pizzas: { margherita: { price, toppings[] }, ... }, rules: { custom: { topping_price } } }
 * Returns null if the shape doesn't match.
 */
function parseObjectShapedMenu(root: any): MenuResponse | null {
  if (!root?.pizzas || Array.isArray(root.pizzas) || typeof root.pizzas !== "object") {
    return null;
  }
  const entries = Object.entries(root.pizzas as Record<string, any>);
  const pizzas = entries
    .filter(([key]) => key !== "custom")
    .map(([key, v]) => ({
      id: toSlugId(key),
      name: toTitleCase(key),
      price: Number((v as any)?.price ?? 0),
      toppingsIncluded: Array.isArray((v as any)?.toppings)
        ? (v as any).toppings.map((t: any) => toSlugId(t))
        : [],
    }));

  const tSet = new Set<string>();
  entries.forEach(([key, v]) => {
    if (key === "custom") return;
    (Array.isArray((v as any)?.toppings) ? (v as any).toppings : []).forEach((t: any) => tSet.add(toSlugId(t)));
  });
  const toppingPrice = Number(root?.rules?.custom?.topping_price ?? 1);
  const toppings = Array.from(tSet).map((slug) => ({ id: slug, name: toTitleCase(slug), price: toppingPrice }));

  if (pizzas.length && toppings.length) return { pizzas, toppings };
  return null;
}


/**
 * Fetch the menu and normalize it into MenuResponse.
 * Supports both array-shaped and object-shaped API responses.
 * Strict mode: throws if the API fails or the shape is unrecognized.
 */
export async function fetchMenu(): Promise<MenuResponse> {
  const { data } = await axios.get(`${API_BASE_URL}/api/menu`, {
    withCredentials: false,
    headers: { Accept: "application/json" },
  });
  const root: any = data?.data ? data.data : data;

  const parsed = parseArrayShapedMenu(root) ?? parseObjectShapedMenu(root);
  if (!parsed) {
    throw new Error("Menu unavailable or invalid shape");
  }
  return parsed;
}

export async function submitOrder(payload: OrderPayload) {
  // Map our internal payload shape to the backend API contract
  // Backend expects: { pizza_type, payment_method, toppings? }

  const pizza_type = payload.type === "custom" ? "custom" : normalizeToApiSlug(payload.pizza);

  const apiPayload: any = {
    pizza_type,
    payment_method: payload.paymentMethod,
    name: payload.name,
    address: payload.address,
    contact_number: payload.contactNumber,
  };

  // Only send toppings for custom pizzas (required in that case)
  if (payload.type === "custom") {
    apiPayload.toppings = (payload.toppings || []).map(normalizeToApiSlug).slice(0, MAX_TOPPINGS);
  }

  const { data } = await axios.post(`${API_BASE_URL}/api/orders`, apiPayload, {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    withCredentials: false,
  });
  return data;
}

