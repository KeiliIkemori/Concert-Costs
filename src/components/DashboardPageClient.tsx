"use client";

import { useConcerts } from "@/hooks/useConcerts";
import { DashboardView } from "./DashboardView";

export function DashboardPageClient() {
  const { concerts, loading, error } = useConcerts();

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>{error}</span>
      </div>
    );
  }

  return <DashboardView concerts={concerts} />;
}
