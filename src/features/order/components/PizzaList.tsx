"use client";

import { formatGBP } from "@/utils/format";
import type { Pizza, Topping } from "@/types";

export function PizzaList({
  pizzas,
  toppings,
  selectedPizzaId,
  onSelect,
}: {
  pizzas: Pizza[];
  toppings: Topping[];
  selectedPizzaId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="space-y-3">
      {pizzas.map((p) => (
        <li
          key={p.id}
          onClick={() => onSelect(p.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(p.id);
            }
          }}
          tabIndex={0}
          role="button"
          className={`flex cursor-pointer select-none items-start justify-between rounded-lg border bg-white p-4 ${
            selectedPizzaId === p.id ? "ring-2 ring-zinc-900" : ""
          }`}
        >
          <div>
            <div className="font-medium">{p.name}</div>
            {!!p.toppingsIncluded?.length && (
              <div className="mt-1 text-xs text-zinc-600">
                Includes: {p.toppingsIncluded
                  .map((id) => toppings.find((t) => t.id === id)?.name ?? id)
                  .join(", ")}
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm font-semibold">{formatGBP(p.price)}</div>
            <input
              type="radio"
              name="pizza"
              aria-label={`Select ${p.name}`}
              checked={selectedPizzaId === p.id}
              onChange={() => onSelect(p.id)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default PizzaList;

