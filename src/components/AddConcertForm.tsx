"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { totalCost } from "@/lib/concert-math";
import { FormRow } from "./FormRow";
import { GenreSelect } from "./GenreSelect";
import { DEFAULT_GENRE } from "@/lib/genres";

export type ConcertFormDetails = {
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: string;
  hours_at_event: string;
  genre: string;
  notes: string;
};

const emptyCosts = {
  ticket_cost: "",
  ticket_fees: "",
  parking_cost: "",
  food_drink_cost: "",
  merchandise_cost: "",
  lodging_cost: "",
  travel_cost: "",
  other_cost: "",
};

const emptyDetails = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "",
  hours_at_event: "",
  genre: DEFAULT_GENRE,
  notes: "",
};

function num(v: string): number {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

type CostForm = typeof emptyCosts;

export function AddConcertForm({
  onSaved,
  onCancel,
  initialDetails,
  initialCosts,
  initialFunRating = 7,
  concertId,
  upcomingId,
  successMessage,
  submitLabel,
}: {
  onSaved?: () => void;
  onCancel?: () => void;
  initialDetails?: Partial<ConcertFormDetails>;
  initialCosts?: Partial<CostForm>;
  initialFunRating?: number;
  concertId?: string;
  upcomingId?: string;
  successMessage?: string;
  submitLabel?: string;
}) {
  const isEdit = Boolean(concertId);
  const resolvedSuccess =
    successMessage ??
    (isEdit
      ? "Concert updated!"
      : "Concert saved! Add another or check your dashboard.");
  const resolvedSubmit =
    submitLabel ?? (isEdit ? "Save changes" : "Save concert");

  const supabase = createClient();
  const [details, setDetails] = useState({
    ...emptyDetails,
    ...initialDetails,
  });
  const [costs, setCosts] = useState({ ...emptyCosts, ...initialCosts });
  const [funRating, setFunRating] = useState(initialFunRating);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runningTotal = useMemo(
    () =>
      totalCost({
        ticket_cost: num(costs.ticket_cost),
        ticket_fees: num(costs.ticket_fees),
        parking_cost: num(costs.parking_cost),
        food_drink_cost: num(costs.food_drink_cost),
        merchandise_cost: num(costs.merchandise_cost),
        lodging_cost: num(costs.lodging_cost),
        travel_cost: num(costs.travel_cost),
        other_cost: num(costs.other_cost),
      }),
    [costs]
  );

  function updateDetail(key: keyof typeof emptyDetails, value: string) {
    setDetails((d) => ({ ...d, [key]: value }));
  }

  function updateCost(key: keyof typeof emptyCosts, value: string) {
    setCosts((c) => ({ ...c, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("You need to be logged in.");
      setSaving(false);
      return;
    }

    const payload = {
      concert_name: details.concert_name.trim(),
      artist: details.artist.trim(),
      venue: details.venue.trim(),
      city: details.city.trim(),
      state: details.state.trim(),
      concert_date: details.concert_date,
      distance_from_home: num(details.distance_from_home),
      hours_at_event: num(details.hours_at_event) || 1,
      ticket_cost: num(costs.ticket_cost),
      ticket_fees: num(costs.ticket_fees),
      parking_cost: num(costs.parking_cost),
      food_drink_cost: num(costs.food_drink_cost),
      merchandise_cost: num(costs.merchandise_cost),
      lodging_cost: num(costs.lodging_cost),
      travel_cost: num(costs.travel_cost),
      other_cost: num(costs.other_cost),
      fun_rating: funRating,
      genre: details.genre || DEFAULT_GENRE,
      notes: details.notes.trim(),
    };

    const saveError = concertId
      ? (
          await supabase.from("concerts").update(payload).eq("id", concertId)
        ).error
      : (
          await supabase.from("concerts").insert({
            user_id: user.id,
            ...payload,
          })
        ).error;

    if (saveError) {
      setSaving(false);
      setError(saveError.message);
      return;
    }

    if (upcomingId) {
      const { error: deleteError } = await supabase
        .from("upcoming_concerts")
        .delete()
        .eq("id", upcomingId);
      if (deleteError) {
        setSaving(false);
        setError(deleteError.message);
        return;
      }
    }

    setSaving(false);
    setSuccess(true);
    if (!upcomingId && !concertId) {
      setDetails(emptyDetails);
      setCosts(emptyCosts);
      setFunRating(7);
    }
    onSaved?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {success && (
        <div role="alert" className="alert alert-success">
          <span>{resolvedSuccess}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <section className="card bg-base-100 shadow-md">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Concert details</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            Tell us where and when the show happened.
          </p>
          <div className="space-y-3">
            <FormRow label="Concert name" htmlFor="concert_name" required>
              <input
                id="concert_name"
                className="input input-bordered w-full"
                value={details.concert_name}
                onChange={(e) => updateDetail("concert_name", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="Artist / band" htmlFor="artist" required>
              <input
                id="artist"
                className="input input-bordered w-full"
                value={details.artist}
                onChange={(e) => updateDetail("artist", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="Genre" htmlFor="genre" required hint="Used in Concert Stats charts">
              <GenreSelect
                id="genre"
                value={details.genre}
                onChange={(v) => updateDetail("genre", v)}
              />
            </FormRow>
            <FormRow label="Venue" htmlFor="venue" required>
              <input
                id="venue"
                className="input input-bordered w-full"
                value={details.venue}
                onChange={(e) => updateDetail("venue", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="City" htmlFor="city" required>
              <input
                id="city"
                className="input input-bordered w-full"
                value={details.city}
                onChange={(e) => updateDetail("city", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="State" htmlFor="state" required>
              <input
                id="state"
                className="input input-bordered w-full"
                value={details.state}
                onChange={(e) => updateDetail("state", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="Concert date" htmlFor="concert_date" required>
              <input
                id="concert_date"
                type="date"
                className="input input-bordered w-full"
                value={details.concert_date}
                onChange={(e) => updateDetail("concert_date", e.target.value)}
                required
              />
            </FormRow>
            <FormRow
              label="Distance (miles)"
              htmlFor="distance"
              hint="How far you traveled from home"
            >
              <input
                id="distance"
                type="number"
                min="0"
                step="0.1"
                className="input input-bordered w-full"
                value={details.distance_from_home}
                onChange={(e) => updateDetail("distance_from_home", e.target.value)}
              />
            </FormRow>
            <FormRow
              label="Hours at event"
              htmlFor="hours"
              required
              hint="Approximate time at the venue"
            >
              <input
                id="hours"
                type="number"
                min="0.5"
                step="0.5"
                className="input input-bordered w-full"
                value={details.hours_at_event}
                onChange={(e) => updateDetail("hours_at_event", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="Notes" htmlFor="notes" hint="Optional memories or details">
              <textarea
                id="notes"
                className="textarea textarea-bordered w-full"
                rows={3}
                value={details.notes}
                onChange={(e) => updateDetail("notes", e.target.value)}
              />
            </FormRow>
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Costs</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            Enter amounts in dollars. Leave blank for $0.
          </p>
          <div className="stat bg-primary/10 rounded-box mb-2">
            <div className="stat-title">Estimated total</div>
            <div className="stat-value text-primary">
              ${runningTotal.toFixed(2)}
            </div>
          </div>
          <div className="space-y-3">
            {(
              [
                ["ticket_cost", "Ticket cost"],
                ["ticket_fees", "Ticket fees"],
                ["parking_cost", "Parking"],
                ["food_drink_cost", "Food & drink"],
                ["merchandise_cost", "Merchandise"],
                ["lodging_cost", "Hotel / lodging"],
                ["travel_cost", "Travel / gas"],
                ["other_cost", "Other"],
              ] as const
            ).map(([key, label]) => (
              <FormRow key={key} label={label} htmlFor={key}>
                <input
                  id={key}
                  type="number"
                  min="0"
                  step="0.01"
                  className="input input-bordered w-full"
                  value={costs[key]}
                  onChange={(e) => updateCost(key, e.target.value)}
                />
              </FormRow>
            ))}
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">How fun was it?</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            1 = Terrible Time · 10 = Best Time Ever
          </p>
          <input
            type="range"
            min={1}
            max={10}
            value={funRating}
            onChange={(e) => setFunRating(Number(e.target.value))}
            className="range range-primary"
          />
          <div className="flex justify-between text-xs px-1">
            <span>Terrible Time</span>
            <span className="font-bold text-lg">{funRating}</span>
            <span>Best Time Ever</span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? <span className="loading loading-spinner" /> : resolvedSubmit}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost btn-lg" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
