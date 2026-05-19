"use client";

import { useEffect, useRef } from "react";
import {
  AddConcertForm,
  type ConcertFormDetails,
} from "./AddConcertForm";
import type { UpcomingConcert } from "@/lib/types";

function toFormDetails(item: UpcomingConcert): Partial<ConcertFormDetails> {
  const today = new Date().toISOString().slice(0, 10);
  return {
    artist: item.artist,
    concert_name: item.concert_name.trim() || `${item.artist} Live`,
    venue: item.venue.trim() || "TBD",
    city: item.city.trim() || "TBD",
    state: item.state.trim() || "TBD",
    concert_date: item.concert_date || today,
    genre: item.genre || "Other",
    notes: item.notes,
    distance_from_home: "",
    hours_at_event: "3",
  };
}

export function MarkAttendedModal({
  item,
  open,
  onClose,
  onComplete,
}: {
  item: UpcomingConcert | null;
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && item) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [open, item]);

  if (!item) return null;

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose}>
      <div className="modal-box max-w-3xl w-11/12 max-h-[90vh] overflow-y-auto">
        <form method="dialog">
          <button
            type="submit"
            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
            aria-label="Close"
          >
            ✕
          </button>
        </form>
        <h3 className="font-bold text-lg mb-1">You went to this show!</h3>
        <p className="text-sm text-base-content/70 mb-4">
          Add costs and your fun rating — it will appear in My Concerts.
        </p>
        <AddConcertForm
          key={item.id}
          initialDetails={toFormDetails(item)}
          upcomingId={item.id}
          successMessage="Saved to My Concerts! This show was removed from Upcoming."
          submitLabel="Save to My Concerts"
          onSaved={() => {
            onComplete();
            onClose();
          }}
        />
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit">close</button>
      </form>
    </dialog>
  );
}
