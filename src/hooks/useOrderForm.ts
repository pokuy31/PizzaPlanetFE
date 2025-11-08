import { useCallback, useState } from "react";
import type { PaymentMethod } from "@/types";

export function useOrderForm() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  const reset = useCallback(() => {
    setName("");
    setAddress("");
    setContactNumber("");
    setPaymentMethod("card");
  }, []);

  return {
    name,
    setName,
    address,
    setAddress,
    contactNumber,
    setContactNumber,
    paymentMethod,
    setPaymentMethod,
    reset,
  } as const;
}

export default useOrderForm;

