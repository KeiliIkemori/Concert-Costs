"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FormRow } from "./FormRow";
import { GenreSelect } from "./GenreSelect";
import { DEFAULT_GENRE } from "@/lib/genres";
import {
  emptyTicketDraft,
  loadTicketDraft,
  saveTicketDraft,
  clearTicketDraft,
  type TicketDraft,
} from "@/lib/ticket-draft";
import {
  TICKET_VENDORS,
  normalizeOtherTicketUrl,
} from "@/lib/ticket-vendors";

export function BuyTicketsPage() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState(emptyTicketDraft);
  const [otherUrl, setOtherUrl] = useState("");
  const [draft, setDraft] = useState<TicketDraft | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [adding, setAdding] = useState(false);

  const refreshDraft = useCallback(() => {
    setDraft(loadTicketDraft());
  }, []);

  useEffect(() => {
    refreshDraft();
    const saved = loadTicketDraft();
    if (saved) {
      setForm({
        artist: saved.artist,
        concert_name: saved.concert_name,
        venue: saved.venue,
        city: saved.city,
        state: saved.state,
        concert_date: saved.concert_date,
        genre: saved.genre,
        notes: saved.notes,
      });
    }
  }, [refreshDraft]);

  function updateField(key: keyof typeof emptyTicketDraft, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function persistDraft(vendorName: string, openedVendor: boolean) {
    saveTicketDraft({
      ...form,
      vendorName,
      openedVendor,
    });
    refreshDraft();
  }

  async function addDraftToUpcoming(sourceDraft: TicketDraft) {
    setAdding(true);
    setMessage(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setMessage({ type: "err", text: "You need to be logged in." });
      setAdding(false);
      return;
    }

    if (!sourceDraft.artist.trim()) {
      setMessage({ type: "err", text: "Artist name is required." });
      setAdding(false);
      return;
    }

    const { error } = await supabase.from("upcoming_concerts").insert({
      user_id: user.id,
      artist: sourceDraft.artist.trim(),
      concert_name: sourceDraft.concert_name.trim(),
      venue: sourceDraft.venue.trim(),
      city: sourceDraft.city.trim(),
      state: sourceDraft.state.trim(),
      concert_date: sourceDraft.concert_date || null,
      genre: sourceDraft.genre || DEFAULT_GENRE,
      notes: sourceDraft.notes.trim()
        ? `${sourceDraft.notes.trim()} (Tickets via ${sourceDraft.vendorName || "vendor"})`
        : `Tickets via ${sourceDraft.vendorName || "vendor"}`,
    });

    setAdding(false);
    if (error) {
      setMessage({ type: "err", text: error.message });
      return;
    }

    clearTicketDraft();
    refreshDraft();
    setMessage({
      type: "ok",
      text: "Added to Upcoming Concerts! Check your calendar and map there.",
    });
    router.push("/upcoming");
  }

  useEffect(() => {
    let handled = false;
    const onVisible = () => {
      if (pathname !== "/buy-tickets") return;
      if (document.visibilityState !== "visible" || handled) return;
      const current = loadTicketDraft();
      if (!current?.openedVendor || !current.artist.trim()) return;
      handled = true;
      void (async () => {
        setAdding(true);
        setMessage(null);
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setAdding(false);
          return;
        }
        const { error } = await supabase.from("upcoming_concerts").insert({
          user_id: user.id,
          artist: current.artist.trim(),
          concert_name: current.concert_name.trim(),
          venue: current.venue.trim(),
          city: current.city.trim(),
          state: current.state.trim(),
          concert_date: current.concert_date || null,
          genre: current.genre || DEFAULT_GENRE,
          notes: current.notes.trim()
            ? `${current.notes.trim()} (Tickets via ${current.vendorName || "vendor"})`
            : `Tickets via ${current.vendorName || "vendor"}`,
        });
        setAdding(false);
        if (!error) {
          clearTicketDraft();
          refreshDraft();
          router.push("/upcoming");
        }
      })();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [pathname, supabase, router, refreshDraft]);

  function openVendor(url: string, vendorName: string) {
    if (!form.artist.trim()) {
      setMessage({ type: "err", text: "Enter an artist or band before opening a ticket site." });
      return;
    }
    setMessage(null);
    persistDraft(vendorName, true);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleVendorClick(vendor: (typeof TICKET_VENDORS)[number]) {
    const url = vendor.buildUrl({
      artist: form.artist.trim(),
      city: form.city.trim(),
    });
    openVendor(url, vendor.name);
  }

  function handleOtherSite() {
    const url = normalizeOtherTicketUrl(otherUrl);
    if (!url) {
      setMessage({ type: "err", text: "Enter a web address for the ticket site." });
      return;
    }
    openVendor(url, "Other site");
    setOtherUrl("");
  }

  return (
    <div className="space-y-8">
      <div className="alert alert-info text-sm">
        <div>
          <p className="font-medium">How this works</p>
          <p className="opacity-90">
            Fill in the show details below, then open a ticket site. When you
            come back to this tab after buying tickets, we add the concert to{" "}
            <strong>Upcoming Concerts</strong> for you. (Ticket sites cannot
            share purchase info with us directly — this uses the details you
            entered.)
          </p>
        </div>
      </div>

      {message && (
        <div
          role="alert"
          className={`alert text-sm ${message.type === "ok" ? "alert-success" : "alert-error"}`}
        >
          <span>{message.text}</span>
        </div>
      )}

      {draft?.openedVendor && (
        <div className="card bg-accent/10 border border-accent shadow-md">
          <div className="card-body gap-3">
            <h2 className="font-semibold">Welcome back!</h2>
            <p className="text-sm">
              Got tickets for <strong>{draft.artist}</strong>
              {draft.concert_name ? ` — ${draft.concert_name}` : ""}? Add it to
              your upcoming shows.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={adding}
                onClick={() => addDraftToUpcoming(draft)}
              >
                {adding ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  "Add to Upcoming Concerts"
                )}
              </button>
              <Link href="/upcoming" className="btn btn-ghost btn-sm">
                View Upcoming
              </Link>
            </div>
          </div>
        </div>
      )}

      <section className="card bg-base-100 shadow-md border border-base-300">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Concert info (for Upcoming Concerts)</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            Enter what you know before you shop for tickets.
          </p>
          <div className="space-y-3">
            <FormRow label="Artist / band" htmlFor="bt-artist" required>
              <input
                id="bt-artist"
                className="input input-bordered w-full"
                value={form.artist}
                onChange={(e) => updateField("artist", e.target.value)}
                required
              />
            </FormRow>
            <FormRow label="Tour / show" htmlFor="bt-show">
              <input
                id="bt-show"
                className="input input-bordered w-full"
                value={form.concert_name}
                onChange={(e) => updateField("concert_name", e.target.value)}
              />
            </FormRow>
            <FormRow label="Genre" htmlFor="bt-genre">
              <GenreSelect
                id="bt-genre"
                value={form.genre}
                onChange={(v) => updateField("genre", v)}
              />
            </FormRow>
            <FormRow label="Venue" htmlFor="bt-venue">
              <input
                id="bt-venue"
                className="input input-bordered w-full"
                value={form.venue}
                onChange={(e) => updateField("venue", e.target.value)}
              />
            </FormRow>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormRow label="City" htmlFor="bt-city">
                <input
                  id="bt-city"
                  className="input input-bordered w-full"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </FormRow>
              <FormRow label="State" htmlFor="bt-state">
                <input
                  id="bt-state"
                  className="input input-bordered w-full"
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                />
              </FormRow>
            </div>
            <FormRow label="Concert date" htmlFor="bt-date">
              <input
                id="bt-date"
                type="date"
                className="input input-bordered w-full"
                value={form.concert_date}
                onChange={(e) => updateField("concert_date", e.target.value)}
              />
            </FormRow>
            <FormRow label="Notes" htmlFor="bt-notes">
              <textarea
                id="bt-notes"
                className="textarea textarea-bordered w-full"
                rows={2}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
              />
            </FormRow>
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md border border-base-300">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Ticket sites</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            Opens in a new tab. Your concert info is saved first.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TICKET_VENDORS.map((vendor) => (
              <button
                key={vendor.id}
                type="button"
                className="btn btn-outline h-auto py-4 flex flex-col items-start gap-1 text-left"
                onClick={() => handleVendorClick(vendor)}
              >
                <span className="font-semibold">{vendor.name}</span>
                <span className="text-xs font-normal opacity-70">
                  {vendor.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md border border-base-300">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Other ticket site</h2>
          <p className="text-sm text-base-content/70 -mt-2">
            Paste any ticket website address not listed above.
          </p>
          <FormRow label="Website URL" htmlFor="bt-other" hint="Example: https://example-tickets.com">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="bt-other"
                type="url"
                className="input input-bordered w-full"
                placeholder="https://"
                value={otherUrl}
                onChange={(e) => setOtherUrl(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-primary sm:flex-shrink-0"
                onClick={handleOtherSite}
              >
                Open site
              </button>
            </div>
          </FormRow>
        </div>
      </section>

      <section className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={adding || !form.artist.trim()}
          onClick={() => {
            persistDraft("Manual", false);
            const d = loadTicketDraft();
            if (d) void addDraftToUpcoming({ ...d, openedVendor: true, vendorName: "Manual" });
          }}
        >
          I already have tickets — add to Upcoming
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            clearTicketDraft();
            refreshDraft();
            setMessage({ type: "ok", text: "Saved concert info cleared." });
          }}
        >
          Clear saved info
        </button>
      </section>
    </div>
  );
}

