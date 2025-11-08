import { useCallback, useEffect, useMemo, useState } from "react";
import type { MenuResponse } from "@/types";
import { MAX_TOPPINGS, PRICES } from "@/constants/config";

export function usePizzaSelection(menu: MenuResponse | null) {
  const [mode, setMode] = useState<"predefined" | "custom">("predefined");
  const [selectedPizza, setSelectedPizza] = useState<string>("");
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);

  // Default select first pizza when menu arrives
  useEffect(() => {
    if (menu?.pizzas?.length && !selectedPizza) {
      setSelectedPizza(menu.pizzas[0].id);
    }
  }, [menu, selectedPizza]);

  const toggleTopping = useCallback((id: string) => {
    setSelectedToppings((prev) => {
      if (prev.includes(id)) return prev.filter((t) => t !== id);
      if (prev.length >= MAX_TOPPINGS) return prev; // limit
      return [...prev, id];
    });
  }, []);

  const total = useMemo(() => {
    if (!menu) return 0;
    if (mode === "custom") {
      return PRICES.baseCustom + selectedToppings.length * PRICES.topping;
    }
    const p = menu.pizzas.find((x) => x.id === selectedPizza);
    return p?.price ?? 0;
  }, [menu, mode, selectedPizza, selectedToppings]);

  const resetSelection = useCallback((defaultPizzaId?: string) => {
    setSelectedToppings([]);
    if (defaultPizzaId) setSelectedPizza(defaultPizzaId);
  }, []);

  return {
    mode,
    setMode,
    selectedPizza,
    setSelectedPizza,
    selectedToppings,
    toggleTopping,
    total,
    resetSelection,
  } as const;
}

export default usePizzaSelection;

