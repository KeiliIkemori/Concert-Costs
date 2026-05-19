"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { UpcomingConcert } from "@/lib/types";

export function useUpcomingConcerts() {
  const [items, setItems] = useState<UpcomingConcert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("upcoming_concerts")
      .select("*")
      .order("concert_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (err) {
      setError(err.message);
      setItems([]);
    } else {
      setItems((data as UpcomingConcert[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return { items, loading, error, refetch: fetchItems };
}
