import { DEFAULT_GENRE } from "./genres";

export const TICKET_DRAFT_KEY = "concert-cost-ticket-draft";

export type TicketDraft = {
  artist: string;
  concert_name: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  genre: string;
  notes: string;
  vendorName: string;
  openedVendor: boolean;
  savedAt: string;
};

export const emptyTicketDraft: {
  artist: string;
  concert_name: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  genre: string;
  notes: string;
} = {
  artist: "",
  concert_name: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  genre: DEFAULT_GENRE,
  notes: "",
};

export function saveTicketDraft(draft: Omit<TicketDraft, "savedAt" | "openedVendor" | "vendorName"> & {
  vendorName?: string;
  openedVendor?: boolean;
}) {
  const full: TicketDraft = {
    ...draft,
    vendorName: draft.vendorName ?? "",
    openedVendor: draft.openedVendor ?? false,
    savedAt: new Date().toISOString(),
  };
  sessionStorage.setItem(TICKET_DRAFT_KEY, JSON.stringify(full));
}

export function loadTicketDraft(): TicketDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(TICKET_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TicketDraft;
  } catch {
    return null;
  }
}

export function clearTicketDraft() {
  sessionStorage.removeItem(TICKET_DRAFT_KEY);
}
