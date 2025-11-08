"use client";

import { useMemo, useState } from "react";
import { submitOrder } from "@/lib/api";
import { MAX_TOPPINGS, PRICES } from "@/constants/config";
import type { OrderPayload } from "@/types";
import { formatGBP } from "@/utils/format";
import PizzaList from "@/features/order/components/PizzaList";
import ToppingsSelector from "@/features/order/components/ToppingsSelector";
import CustomerForm from "@/features/order/components/CustomerForm";
import PaymentSelector from "@/features/order/components/PaymentSelector";
import Spinner from "@/components/ui/Spinner";
import { useMenu } from "@/hooks/useMenu";
import { usePizzaSelection } from "@/hooks/usePizzaSelection";
import { useOrderForm } from "@/hooks/useOrderForm";
import Script from "next/script";

export default function PizzaPlanet() {
  const { menu, loading: menuLoading } = useMenu();
  const {
    mode,
    setMode,
    selectedPizza,
    setSelectedPizza,
    selectedToppings,
    toggleTopping,
    total,
    resetSelection,
  } = usePizzaSelection(menu);
  const {
    name,
    setName,
    address,
    setAddress,
    contactNumber,
    setContactNumber,
    paymentMethod,
    setPaymentMethod,
    reset: resetForm,
  } = useOrderForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    if (!name.trim() || !address.trim() || !contactNumber.trim()) return false;
    if (mode === "predefined") {
      return !!selectedPizza;
    }
    return selectedToppings.length > 0 && selectedToppings.length <= MAX_TOPPINGS;
  }, [name, address, contactNumber, mode, selectedPizza, selectedToppings]);

  async function onSubmit() {
    if (!menu) return;
    setLoading(true);
    setMessage(null);
    try {
      const pizza = mode === "predefined" ? (menu.pizzas.find((p) => p.id === selectedPizza)?.id || selectedPizza) : "custom";
      const toppings = mode === "predefined" ? (menu.pizzas.find((p) => p.id === selectedPizza)?.toppingsIncluded || []) : selectedToppings;
      const payload: OrderPayload = {
        type: mode,
        pizza,
        toppings,
        paymentMethod,
        name,
        address,
        contactNumber,
        total,
        placedAt: new Date().toISOString(),
      };
      await submitOrder(payload);
      const successMsg = `Paid via ${paymentMethod.toUpperCase()}. Total: ${formatGBP(total)}`;
      const swalFn = (window as unknown as { swal?: (title: string, text: string, icon: string) => void }).swal;
      if (typeof swalFn === "function") {
        swalFn("Order successful!", successMsg, "success");
      } else {
        setMessage(`Order successful! ${successMsg}`);
      }
      // Clear form after successful submission
      resetForm();
      resetSelection(menu?.pizzas?.[0]?.id);
    } catch (e) {
      let errorMessage = "Failed to place order. Check API base URL.";
      const err = e as { response?: { data?: { message?: string } } };
      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <main className="mx-auto max-w-4xl p-6">
        <h1 className="text-3xl font-semibold">PizzaPlanet</h1>
        <Script src="https://unpkg.com/sweetalert/dist/sweetalert.min.js" strategy="afterInteractive" />

        <p className="text-sm text-zinc-600">Build an order and pay by Card or PayPal (mocked).</p>

        {/* Mode selector */}
        <div className="mt-6 inline-flex rounded-lg border bg-white p-1 text-sm shadow">
          {(["predefined", "custom"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-md ${mode === m ? "bg-zinc-900 text-white" : "text-zinc-700"}`}
            >
              {m === "predefined" ? "Choose a pizza" : `Make your own Pizza`}
            </button>
          ))}
        </div>

        {/* Content */}
        {menuLoading ? (
          <div className="mt-8"><Spinner label="Loading menu…" /></div>
        ) : !menu ? (
          <p className="mt-8 text-red-600">Failed to load menu. Check API base URL.</p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Left: selection */}
            <section className="md:col-span-2">
              {mode === "predefined" ? (
                <PizzaList
                  pizzas={menu.pizzas}
                  toppings={menu.toppings}
                  selectedPizzaId={selectedPizza}
                  onSelect={setSelectedPizza}
                />
              ) : (
                <ToppingsSelector
                  toppings={menu.toppings}
                  selected={selectedToppings}
                  max={MAX_TOPPINGS}
                  basePrice={PRICES.baseCustom}
                  toppingPrice={PRICES.topping}
                  onToggle={toggleTopping}
                />
              )}
            </section>

            {/* Right: summary */}
            <aside className="space-y-4 rounded-lg border bg-white p-4">
              <h2 className="font-medium">Summary</h2>
              <div className="text-sm">
                <div>Mode: <span className="font-medium">{mode === "predefined" ? "Predefined" : "Custom"}</span></div>
                <div>Total: <span className="font-semibold">{formatGBP(total)}</span></div>
              </div>
              <div className="space-y-4 text-sm">
                <CustomerForm
                  name={name}
                  address={address}
                  contactNumber={contactNumber}
                  onName={setName}
                  onAddress={setAddress}
                  onContactNumber={setContactNumber}
                />
                <PaymentSelector value={paymentMethod} onChange={setPaymentMethod} />
              </div>
              <button
                onClick={onSubmit}
                disabled={loading || !canSubmit}
                className="w-full rounded-md bg-zinc-900 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? "Placing order…" : "Place order"}
              </button>
              {message && <div className="rounded-md bg-zinc-100 p-2 text-sm">{message}</div>}
            </aside>
          </div>
        )}

      </main>
    </div>
  );
}
