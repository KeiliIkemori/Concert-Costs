export type TicketVendor = {
  id: string;
  name: string;
  description: string;
  buildUrl: (search: { artist: string; city?: string }) => string;
};

export const TICKET_VENDORS: TicketVendor[] = [
  {
    id: "ticketmaster",
    name: "Ticketmaster",
    description: "Large concerts and tours",
    buildUrl: ({ artist, city }) => {
      const q = [artist, city].filter(Boolean).join(" ");
      return `https://www.ticketmaster.com/search?q=${encodeURIComponent(q)}`;
    },
  },
  {
    id: "livenation",
    name: "Live Nation",
    description: "Official tickets for many tours",
    buildUrl: ({ artist }) =>
      `https://www.livenation.com/search?query=${encodeURIComponent(artist)}`,
  },
  {
    id: "stubhub",
    name: "StubHub",
    description: "Resale marketplace",
    buildUrl: ({ artist }) =>
      `https://www.stubhub.com/find/s/?q=${encodeURIComponent(artist)}`,
  },
  {
    id: "seatgeek",
    name: "SeatGeek",
    description: "Tickets plus deal scores",
    buildUrl: ({ artist }) =>
      `https://seatgeek.com/search?search=${encodeURIComponent(artist)}`,
  },
  {
    id: "axs",
    name: "AXS",
    description: "Venue and artist tickets",
    buildUrl: ({ artist }) =>
      `https://www.axs.com/search?searchQuery=${encodeURIComponent(artist)}`,
  },
  {
    id: "vividseats",
    name: "Vivid Seats",
    description: "Resale with buyer guarantee",
    buildUrl: ({ artist }) =>
      `https://www.vividseats.com/search?search=${encodeURIComponent(artist)}`,
  },
  {
    id: "eventbrite",
    name: "Eventbrite",
    description: "Smaller shows and festivals",
    buildUrl: ({ artist }) =>
      `https://www.eventbrite.com/d/united-states--/music/?q=${encodeURIComponent(artist)}`,
  },
];

export function normalizeOtherTicketUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
