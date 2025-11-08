# PizzaPlanet Web

A modern Next.js + TypeScript frontend for ordering pizzas against a Laravel backend API. It supports both predefined pizzas and a "Make your own" flow, enforces topping limits, and submits orders to the backend using the required field names.

Strict API mode: the app does not fall back to local data. If the API is unavailable or returns an unexpected shape, the UI shows a clear error.

## Tech stack

- Next.js 16
- React 19 + Hooks
- TypeScript
- Tailwind CSS 4 (utility classes)
- Axios
- ESLint (Next.js config)

## Features

- Predefined vs Custom pizza selection
- Max toppings enforcement (default 4)
- Pricing summary (custom base + per-topping)
- Accessible, clickable pizza cards (keyboard support: Enter/Space)
- Loading spinner and error states for menu fetch
- Customer details form (name, address, contact number)
- Payment method selection (card/paypal)
- SweetAlert success popup upon order submission
- Form reset after successful submission
- Clean architecture with feature components, hooks, and utils

## Folder structure

```
src/
  app/
    page.tsx                  # Main page composing feature components and hooks
  components/
    ui/Spinner.tsx            # Reusable loading spinner
  constants/config.ts         # API base URL, prices, limits
  features/
    order/
      components/
        CustomerForm.tsx      # Name, address, contact number
        PaymentSelector.tsx   # Card / PayPal radios
        PizzaList.tsx         # Predefined pizza cards (clickable)
        ToppingsSelector.tsx  # Custom pizza toppings grid
  hooks/
    useMenu.ts                # Fetch menu with loading/error/refetch
    useOrderForm.ts           # Customer fields + reset
    usePizzaSelection.ts      # Mode, selection, totals, reset
  lib/
    api.ts                    # fetchMenu + submitOrder (strict API mode)
  types/
    index.ts                  # Pizza, Topping, MenuResponse, OrderPayload, etc.
  utils/
    format.ts                 # formatGBP
    strings.ts                # slug/title/diacritics helpers
```

## Getting started

### Prerequisites

- Node.js 18+ (Next.js 16 requirement)
- A running Laravel backend exposing the Pizza API (e.g., http://localhost)

### Install

```
npm install
```

### Environment

Create `.env.local` in the project root:

```
# Use your Laravel app origin (no trailing slash)
NEXT_PUBLIC_API_BASE_URL=http://localhost
```

Notes:

- The app trims trailing slashes. `http://localhost/` becomes `http://localhost`.
- If unset, it defaults to `http://localhost`.

### Run

```
npm run dev
```

Open http://localhost:3000.

### Build and start

```
npm run build
npm run start
```

### Lint

```
npm run lint
```

> Formatting: Prettier is not configured yet. If you want repo‑wide formatting, add Prettier and run `prettier --write .`.

## Configuration

`src/constants/config.ts`:

```ts
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost";
export const MAX_TOPPINGS = 4;
export const PRICES = { baseCustom: 10, topping: 1 } as const;
```

- MAX_TOPPINGS is enforced in the UI (custom pizzas only)
- Prices determine the Summary total (custom base + per topping)

## API integration

### Endpoints (Laravel backend)

- GET `${API_BASE_URL}/api/menu`
- POST `${API_BASE_URL}/api/orders`

### Menu response shapes supported

The app normalizes either of these shapes to `MenuResponse`:

1. Array-shaped

```json
{
  "pizzas": [
    {
      "id": "margherita",
      "name": "Margherita",
      "price": 12,
      "toppingsIncluded": ["cheese", "tomato"]
    }
  ],
  "toppings": [{ "id": "jalapenos", "name": "Jalapenos", "price": 1 }],
  "rules": { "custom": { "topping_price": 1 } }
}
```

2. Object-shaped

```json
{
  "pizzas": {
    "margherita": { "price": 12, "toppings": ["cheese", "tomato"] },
    "romana": { "price": 13, "toppings": ["anchovy", "capers"] },
    "custom": {}
  },
  "rules": { "custom": { "topping_price": 1 } }
}
```

If parsing fails, the UI shows "Failed to load menu. Check API base URL." and no fallback data is used.

### Order payload mapping

UI builds an `OrderPayload` and maps it to the backend contract:

- Backend expects: `{ pizza_type, payment_method, toppings?, name, address, contact_number }`
- `pizza_type` is either `"custom"` or a space‑separated lowercase string (diacritics stripped) derived from the UI pizza id (e.g., `"green-pepper"` → `"green pepper"`)
- `toppings` sent only for custom pizzas (required if `pizza_type == "custom"`); max 4 enforced client‑side

Example UI payload (client):

```json
{
  "type": "custom",
  "pizza": "custom",
  "toppings": ["green-pepper", "jalapenos"],
  "paymentMethod": "card",
  "name": "Ada Lovelace",
  "address": "12 Baker St",
  "contactNumber": "+44 7700 900123",
  "total": 12,
  "placedAt": "2025-01-01T12:00:00.000Z"
}
```

Mapped POST body (server):

```json
{
  "pizza_type": "custom",
  "payment_method": "card",
  "name": "Ada Lovelace",
  "address": "12 Baker St",
  "contact_number": "+44 7700 900123",
  "toppings": ["green pepper", "jalapenos"]
}
```

## UI/UX notes

- Entire pizza card is clickable; radios remain for accessibility and semantics.
- Keyboard: focus a pizza card and press Enter/Space to select.
- Spinner displayed while fetching menu; errors surfaced if fetch fails.
- On success, a SweetAlert popup is attempted (CDN). If unavailable, an inline success message appears.

## Architecture notes

- `src/app/page.tsx` composes feature components and consumes hooks.
- Hooks:
  - `useMenu`: fetches menu; exposes `{ menu, loading, error, refetch }`.
  - `usePizzaSelection`: manages predefined/custom mode, selection, topping toggles, and `total`.
  - `useOrderForm`: manages customer form fields and `reset`.
- Utilities:
  - `strings.ts`: `stripDiacritics`, `toSlugId`, `toTitleCase`, `normalizeToApiSlug`.
  - `format.ts`: `formatGBP`.
- API layer (`lib/api.ts`): axios for GET/POST; normalizes menu; maps UI payload to backend.

## Troubleshooting

- Menu won’t load:
  - Ensure `.env.local` has `NEXT_PUBLIC_API_BASE_URL` pointing to your Laravel origin (no trailing slash).
  - Check CORS on the Laravel app to allow the Next.js origin.
- Order validation errors:
  - Confirm `pizza_type` normalization and `toppings` values match backend expectations.
  - Ensure required fields are provided: name, address, contact number, payment method.
- SweetAlert not shown:
  - The app loads SweetAlert via CDN; verify network access or expect fallback inline message.

## License

Not specified.
