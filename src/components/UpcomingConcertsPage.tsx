"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUpcomingConcerts } from "@/hooks/useUpcomingConcerts";
import type { UpcomingConcert } from "@/lib/types";
import { formatDisplayDate } from "@/lib/format-date";
import { FormRow } from "./FormRow";
import { GenreSelect } from "./GenreSelect";
import { DEFAULT_GENRE } from "@/lib/genres";
import { MarkAttendedModal } from "./MarkAttendedModal";
import { UpcomingConcertsCalendar } from "./UpcomingConcertsCalendar";

type EditForm = {
  artist: string;
  concert_name: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  genre: string;
  notes: string;
};

function toEditForm(item: UpcomingConcert): EditForm {
  return {
    artist: item.artist,
    concert_name: item.concert_name,
    venue: item.venue,
    city: item.city,
    state: item.state,
    concert_date: item.concert_date ?? "",
    genre: item.genre || DEFAULT_GENRE,
    notes: item.notes,
  };
}

export function UpcomingConcertsPage() {
  const { items, loading, error, refetch } = useUpcomingConcerts();
  const supabase = createClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [attendedItem, setAttendedItem] = useState<UpcomingConcert | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const listItems = selectedDate
    ? items.filter((i) => i.concert_date?.slice(0, 10) === selectedDate)
    : items;

  function startEdit(item: UpcomingConcert) {
    setEditingId(item.id);
    setEditForm(toEditForm(item));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(null);
  }

  async function saveEdit(id: string) {
    if (!editForm) return;
    setSaving(true);
    const { error: err } = await supabase
      .from("upcoming_concerts")
      .update({
        artist: editForm.artist.trim(),
        concert_name: editForm.concert_name.trim(),
        venue: editForm.venue.trim(),
        city: editForm.city.trim(),
        state: editForm.state.trim(),
        concert_date: editForm.concert_date || null,
        genre: editForm.genre || DEFAULT_GENRE,
        notes: editForm.notes.trim(),
      })
      .eq("id", id);

    setSaving(false);
    if (!err) {
      cancelEdit();
      refetch();
    }
  }

  function updateEdit(key: keyof EditForm, value: string) {
    setEditForm((f) => (f ? { ...f, [key]: value } : f));
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-base-content/70">
        Shows you are planning to attend. Update details anytime, then log them
        in My Concerts after you go.
      </p>

      {loading && (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      )}

      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && (
        <UpcomingConcertsCalendar
          items={items}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      )}

      {!loading && !error && items.length === 0 && (
        <div className="hero bg-base-100 rounded-box shadow-inner py-12 border border-base-300">
          <div className="hero-content text-center">
            <div className="max-w-md">
              <h3 className="text-xl font-bold mb-2">No upcoming shows</h3>
              <p className="text-base-content/70">
                Move something from your Bucket List to Upcoming Concerts when
                you have tickets or a date planned.
              </p>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-semibold">
              {selectedDate
                ? `Shows on ${formatDisplayDate(selectedDate)}`
                : "All upcoming shows"}
            </h2>
            {selectedDate && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedDate(null)}
              >
                Show all
              </button>
            )}
          </div>

          {listItems.length === 0 && selectedDate && (
            <p className="text-sm text-base-content/60 mb-4">
              No shows on this date. Pick another day on the calendar or show all.
            </p>
          )}

          <div className="grid gap-4">
          {listItems.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <article
                key={item.id}
                className="card bg-base-100 shadow-md border border-base-300 border-l-4 border-l-accent"
              >
                <div className="card-body gap-3">
                  {isEditing && editForm ? (
                    <div className="space-y-3">
                      <h3 className="font-semibold">Edit show details</h3>
                      <FormRow label="Artist" htmlFor={`u-artist-${item.id}`} required>
                        <input
                          id={`u-artist-${item.id}`}
                          className="input input-bordered w-full input-sm"
                          value={editForm.artist}
                          onChange={(e) => updateEdit("artist", e.target.value)}
                        />
                      </FormRow>
                      <FormRow label="Tour / show" htmlFor={`u-show-${item.id}`}>
                        <input
                          id={`u-show-${item.id}`}
                          className="input input-bordered w-full input-sm"
                          value={editForm.concert_name}
                          onChange={(e) => updateEdit("concert_name", e.target.value)}
                        />
                      </FormRow>
                      <FormRow label="Genre" htmlFor={`u-genre-${item.id}`}>
                        <GenreSelect
                          id={`u-genre-${item.id}`}
                          size="sm"
                          value={editForm.genre}
                          onChange={(v) => updateEdit("genre", v)}
                        />
                      </FormRow>
                      <FormRow label="Venue" htmlFor={`u-venue-${item.id}`}>
                        <input
                          id={`u-venue-${item.id}`}
                          className="input input-bordered w-full input-sm"
                          value={editForm.venue}
                          onChange={(e) => updateEdit("venue", e.target.value)}
                        />
                      </FormRow>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormRow label="City" htmlFor={`u-city-${item.id}`}>
                          <input
                            id={`u-city-${item.id}`}
                            className="input input-bordered w-full input-sm"
                            value={editForm.city}
                            onChange={(e) => updateEdit("city", e.target.value)}
                          />
                        </FormRow>
                        <FormRow label="State" htmlFor={`u-state-${item.id}`}>
                          <input
                            id={`u-state-${item.id}`}
                            className="input input-bordered w-full input-sm"
                            value={editForm.state}
                            onChange={(e) => updateEdit("state", e.target.value)}
                          />
                        </FormRow>
                      </div>
                      <FormRow label="Concert date" htmlFor={`u-date-${item.id}`}>
                        <input
                          id={`u-date-${item.id}`}
                          type="date"
                          className="input input-bordered w-full input-sm"
                          value={editForm.concert_date}
                          onChange={(e) => updateEdit("concert_date", e.target.value)}
                        />
                      </FormRow>
                      <FormRow label="Notes" htmlFor={`u-notes-${item.id}`}>
                        <textarea
                          id={`u-notes-${item.id}`}
                          className="textarea textarea-bordered w-full textarea-sm"
                          rows={2}
                          value={editForm.notes}
                          onChange={(e) => updateEdit("notes", e.target.value)}
                        />
                      </FormRow>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={saving}
                          onClick={() => saveEdit(item.id)}
                        >
                          {saving ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            "Save changes"
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold">{item.artist}</h3>
                          {item.concert_name?.trim() && (
                            <p className="text-base-content/80">{item.concert_name}</p>
                          )}
                          {(item.venue || item.city || item.state) && (
                            <p className="text-sm text-base-content/60">
                              {[item.venue, [item.city, item.state].filter(Boolean).join(", ")]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                        <span className="badge badge-accent badge-outline">
                          {formatDisplayDate(item.concert_date)}
                        </span>
                      </div>
                      {item.notes?.trim() && (
                        <p className="text-sm">
                          <span className="font-medium">Notes: </span>
                          {item.notes}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => startEdit(item)}
                        >
                          Update details
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setAttendedItem(item)}
                        >
                          I went — add to My Concerts
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
          </div>

        </section>
      )}

      <MarkAttendedModal
        item={attendedItem}
        open={!!attendedItem}
        onClose={() => setAttendedItem(null)}
        onComplete={refetch}
      />
    </div>
  );
}



