"use client";

import { useState } from "react";
import { useConcerts } from "@/hooks/useConcerts";
import { ConcertCard } from "./ConcertCard";
import { EmptyState } from "./EmptyState";
import { AddConcertForm } from "./AddConcertForm";
import { concertToFormValues } from "@/lib/concert-form";
import type { Concert } from "@/lib/types";

export function MyConcertsList() {
  const { concerts, loading, error, refetch } = useConcerts();
  const [editingId, setEditingId] = useState<string | null>(null);

  function startEdit(concert: Concert) {
    setEditingId(concert.id);
  }

  function cancelEdit() {
    setEditingId(null);
  }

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

  if (concerts.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid gap-4">
      {concerts.map((c) => {
        const isEditing = editingId === c.id;
        const formValues = concertToFormValues(c);

        return (
          <article
            key={c.id}
            className="card bg-base-100 shadow-md border border-base-300"
          >
            <div className="card-body gap-4">
              {isEditing ? (
                <>
                  <h2 className="text-lg font-semibold">Edit concert</h2>
                  <AddConcertForm
                    concertId={c.id}
                    initialDetails={formValues.details}
                    initialCosts={formValues.costs}
                    initialFunRating={formValues.funRating}
                    onSaved={() => {
                      cancelEdit();
                      refetch();
                    }}
                    onCancel={cancelEdit}
                  />
                </>
              ) : (
                <>
                  <ConcertCard concert={c} embedded />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm w-fit"
                    onClick={() => startEdit(c)}
                  >
                    Edit concert
                  </button>
                </>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
