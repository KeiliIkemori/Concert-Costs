"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useBucketList } from "@/hooks/useBucketList";
import type { BucketListItem } from "@/lib/types";
import { formatDisplayDate } from "@/lib/format-date";
import { FormRow } from "./FormRow";
import { DEFAULT_GENRE } from "@/lib/genres";

const emptyForm = {
  artist: "",
  concert_name: "",
  venue: "",
  city: "",
  state: "",
  target_date: "",
  notes: "",
};

function BucketListCard({
  item,
  crossedOff,
  onCrossOff,
  onAddToUpcoming,
  busy,
}: {
  item: BucketListItem;
  crossedOff?: boolean;
  onCrossOff?: () => void;
  onAddToUpcoming?: () => void;
  busy?: boolean;
}) {
  return (
    <article
      className={`card bg-base-100 shadow-md border border-base-300 border-l-4 ${
        crossedOff ? "border-l-base-300 opacity-80" : "border-l-secondary"
      }`}
    >
      <div className="card-body gap-2">
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <h3
              className={`text-lg font-bold ${crossedOff ? "line-through text-base-content/60" : ""}`}
            >
              {item.artist}
            </h3>
            {item.concert_name?.trim() && (
              <p
                className={`text-base-content/80 ${crossedOff ? "line-through" : ""}`}
              >
                {item.concert_name}
              </p>
            )}
            {(item.venue || item.city || item.state) && (
              <p className="text-sm text-base-content/60">
                {[item.venue, [item.city, item.state].filter(Boolean).join(", ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {crossedOff && item.crossed_off_at && (
              <p className="text-xs text-base-content/50 mt-1">
                Crossed off {formatDisplayDate(item.crossed_off_at.slice(0, 10))}
              </p>
            )}
          </div>
          {!crossedOff && (
            <span className="badge badge-secondary badge-outline">
              {formatDisplayDate(item.target_date)}
            </span>
          )}
        </div>
        {item.notes?.trim() && (
          <p className="text-sm border-t border-base-300 pt-2">
            <span className="font-medium">Notes: </span>
            {item.notes}
          </p>
        )}
        {!crossedOff && onCrossOff && onAddToUpcoming && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={busy}
              onClick={onCrossOff}
            >
              Cross off list
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={busy}
              onClick={onAddToUpcoming}
            >
              Add to Upcoming Concerts
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function BucketListPage() {
  const active = useBucketList("active");
  const crossed = useBucketList("crossed_off");
  const supabase = createClient();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const loading = active.loading || crossed.loading;
  const error = active.error || crossed.error;

  function updateField(key: keyof typeof emptyForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setSuccess(false);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setFormError("You need to be logged in.");
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase.from("bucket_list").insert({
      user_id: user.id,
      artist: form.artist.trim(),
      concert_name: form.concert_name.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      target_date: form.target_date || null,
      notes: form.notes.trim(),
      status: "active",
    });

    setSaving(false);
    if (insertError) {
      setFormError(insertError.message);
      return;
    }

    setSuccess(true);
    setForm(emptyForm);
    active.refetch();
  }

  async function crossOff(item: BucketListItem) {
    setActionId(item.id);
    const { error: err } = await supabase
      .from("bucket_list")
      .update({
        status: "crossed_off",
        crossed_off_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    setActionId(null);
    if (!err) {
      active.refetch();
      crossed.refetch();
    }
  }

  async function addToUpcoming(item: BucketListItem) {
    setActionId(item.id);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setActionId(null);
      return;
    }

    const { error: insertErr } = await supabase.from("upcoming_concerts").insert({
      user_id: user.id,
      bucket_list_id: item.id,
      artist: item.artist,
      concert_name: item.concert_name,
      venue: item.venue,
      city: item.city,
      state: item.state,
      concert_date: item.target_date,
      genre: DEFAULT_GENRE,
      notes: item.notes,
    });

    if (!insertErr) {
      await supabase
        .from("bucket_list")
        .update({ status: "moved_to_upcoming" })
        .eq("id", item.id);
      active.refetch();
    }
    setActionId(null);
  }

  return (
    <div className="space-y-8">
      <section className="card bg-base-100 shadow-md border border-base-300">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Add to bucket list</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            Artists and bands you want to see someday.
          </p>

          {success && (
            <div role="alert" className="alert alert-success text-sm">
              <span>Added to your bucket list!</span>
            </div>
          )}
          {formError && (
            <div role="alert" className="alert alert-error text-sm">
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <FormRow label="Artist / band" htmlFor="bl-artist" required>
              <input
                id="bl-artist"
                className="input input-bordered w-full"
                value={form.artist}
                onChange={(e) => updateField("artist", e.target.value)}
                placeholder="e.g. Taylor Swift"
                required
              />
            </FormRow>
            <FormRow
              label="Tour / show"
              htmlFor="bl-concert"
              hint="Optional — tour name or event title"
            >
              <input
                id="bl-concert"
                className="input input-bordered w-full"
                value={form.concert_name}
                onChange={(e) => updateField("concert_name", e.target.value)}
                placeholder="e.g. Eras Tour"
              />
            </FormRow>
            <FormRow label="Venue" htmlFor="bl-venue" hint="Optional">
              <input
                id="bl-venue"
                className="input input-bordered w-full"
                value={form.venue}
                onChange={(e) => updateField("venue", e.target.value)}
              />
            </FormRow>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormRow label="City" htmlFor="bl-city" hint="Optional">
                <input
                  id="bl-city"
                  className="input input-bordered w-full"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </FormRow>
              <FormRow label="State" htmlFor="bl-state" hint="Optional">
                <input
                  id="bl-state"
                  className="input input-bordered w-full"
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                />
              </FormRow>
            </div>
            <FormRow
              label="Target date"
              htmlFor="bl-date"
              hint="Optional — when you hope to see them"
            >
              <input
                id="bl-date"
                type="date"
                className="input input-bordered w-full"
                value={form.target_date}
                onChange={(e) => updateField("target_date", e.target.value)}
              />
            </FormRow>
            <FormRow label="Notes" htmlFor="bl-notes" hint="Optional">
              <textarea
                id="bl-notes"
                className="textarea textarea-bordered w-full"
                rows={2}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Ticket alerts, who you want to go with, etc."
              />
            </FormRow>
            <button
              type="submit"
              className="btn btn-primary w-full sm:w-auto"
              disabled={saving}
            >
              {saving ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Add to bucket list"
              )}
            </button>
          </form>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Your bucket list</h2>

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

        {!loading && !error && active.items.length === 0 && (
          <div className="hero bg-base-100 rounded-box shadow-inner py-12 border border-base-300">
            <div className="hero-content text-center">
              <div className="max-w-md">
                <h3 className="text-xl font-bold mb-2">Nothing on your list yet</h3>
                <p className="text-base-content/70">
                  Add artists above, then move them to Upcoming when you are
                  planning a show, or cross them off when you are done dreaming.
                </p>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && active.items.length > 0 && (
          <div className="grid gap-4">
            {active.items.map((item) => (
              <BucketListCard
                key={item.id}
                item={item}
                busy={actionId === item.id}
                onCrossOff={() => crossOff(item)}
                onAddToUpcoming={() => addToUpcoming(item)}
              />
            ))}
          </div>
        )}
      </section>

      {!loading && crossed.items.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-2">Crossed off</h2>
          <p className="text-sm text-base-content/60 mb-4">
            Items you removed from your wish list — saw them, lost interest, or
            moved on.
          </p>
          <div className="grid gap-4">
            {crossed.items.map((item) => (
              <BucketListCard key={item.id} item={item} crossedOff />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

