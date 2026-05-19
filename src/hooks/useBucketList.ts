"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { BucketListItem, BucketListStatus } from "@/lib/types";

export function useBucketList(status?: BucketListStatus | BucketListStatus[]) {
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    let query = supabase
      .from("bucket_list")
      .select("*")
      .order("target_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (status) {
      const statuses = Array.isArray(status) ? status : [status];
      query = query.in("status", statuses);
    }

    const { data, error: err } = await query;

    if (err) {
      setError(err.message);
      setItems([]);
    } else {
      setItems((data as BucketListItem[]) ?? []);
    }
    setLoading(false);
  }, [status]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return { items, loading, error, refetch: fetchItems };
}
