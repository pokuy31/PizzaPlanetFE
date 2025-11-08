"use client";

import { formatGBP } from "@/utils/format";
import type { Topping } from "@/types";

export function ToppingsSelector({
  toppings,
  selected,
  max,
  basePrice,
  toppingPrice,
  onToggle,
}: {
  toppings: Topping[];
  selected: string[];
  max: number;
  basePrice: number;
  toppingPrice: number;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="mb-2 text-sm text-zinc-600">
        Base price {formatGBP(basePrice)} + {formatGBP(toppingPrice)} per topping. Pick up to {max} toppings.
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {toppings.map((t) => {
          const disabled = !selected.includes(t.id) && selected.length >= max;
          return (
            <label
              key={t.id}
              className={`flex items-center justify-between rounded-md border p-2 text-sm ${disabled ? "opacity-50" : ""}`}
            >
              <span>{t.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-600">{formatGBP(toppingPrice)}</span>
                <input
                  type="checkbox"
                  checked={selected.includes(t.id)}
                  onChange={() => onToggle(t.id)}
                  disabled={disabled}
                />
              </div>
            </label>
          );
        })}
      </div>
      <div className="mt-3 text-xs text-zinc-600">Selected: {selected.length}/{max}</div>
    </div>
  );
}

export default ToppingsSelector;

