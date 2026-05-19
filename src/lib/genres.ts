export const CONCERT_GENRES = [
  "Rock",
  "Pop",
  "Country",
  "Hip-Hop / Rap",
  "R&B / Soul",
  "Electronic / EDM",
  "Jazz",
  "Classical",
  "Christian",
  "Metal",
  "Indie",
  "Alternative",
  "Folk",
  "Latin",
  "K-Pop",
  "Other",
] as const;

export type ConcertGenre = (typeof CONCERT_GENRES)[number];

export const DEFAULT_GENRE: ConcertGenre = "Other";
