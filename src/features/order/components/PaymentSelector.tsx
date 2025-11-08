"use client";

import type { PaymentMethod } from "@/types";

export function PaymentSelector({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
}) {
  return (
    <div className="space-y-2 text-sm">
      <div className="font-medium">Payment</div>
      <label className="flex items-center gap-2">
        <input type="radio" name="pay" checked={value === "card"} onChange={() => onChange("card")} />
        Card
      </label>
      <label className="flex items-center gap-2">
        <input type="radio" name="pay" checked={value === "paypal"} onChange={() => onChange("paypal")} />
        PayPal
      </label>
    </div>
  );
}

export default PaymentSelector;

