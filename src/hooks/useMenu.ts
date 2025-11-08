import { useCallback, useEffect, useState } from "react";
import { fetchMenu } from "@/lib/api";
import type { MenuResponse } from "@/types";

export function useMenu() {
  const [menu, setMenu] = useState<MenuResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const m = await fetchMenu();
      setMenu(m);
    } catch (e: any) {
      setMenu(null);
      setError(e?.message || "Failed to load menu");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { menu, loading, error, refetch } as const;
}

export default useMenu;

