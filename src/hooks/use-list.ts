"use client";
import { useCallback, useEffect, useState } from "react";

/** Loads a list from one of our API routes. `items` is null until a load has succeeded. */
export function useList<T>(url: string, key: "documents" | "conversations") {
  const [items, setItems] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loads, setLoads] = useState(0);

  const reload = useCallback(() => {
    setFailed(false);
    setLoads((count) => count + 1);
  }, []);

  useEffect(() => {
    fetch(url)
      .then((response) => (response.ok ? response.json() : Promise.reject(response)))
      .then((data) => setItems(data[key]))
      .catch(() => setFailed(true));
  }, [url, key, loads]);

  return { items, failed, reload };
}
