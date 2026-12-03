"use client";
import { useEffect, useState } from "react";

export function useDebouncedSearch(query: string, delay = 120): string {
  const [value, setValue] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setValue(query), delay);
    return () => clearTimeout(timer);
  }, [query, delay]);
  return value;
}
