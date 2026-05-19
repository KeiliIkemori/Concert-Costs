import { ConcertStatsPage } from "@/components/ConcertStatsPage";

export default function ConcertStatsRoute() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Concert Stats</h1>
      <p className="text-base-content/70 mb-6">
        Genres, artists, and where your shows are — past and upcoming.
      </p>
      <ConcertStatsPage />
    </div>
  );
}
