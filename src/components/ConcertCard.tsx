import type { Concert } from "@/lib/types";
import {
  COST_CATEGORIES,
  costPerHour,
  formatCurrency,
  formatDate,
  funPointsPer100,
  funRatingLabel,
  totalCost,
} from "@/lib/concert-math";

export function ConcertCard({
  concert,
  embedded = false,
}: {
  concert: Concert;
  embedded?: boolean;
}) {
  const total = totalCost(concert);
  const cph = costPerHour(concert);
  const funPer100 = funPointsPer100(concert);

  const topCategories = COST_CATEGORIES.filter(
    (c) => Number(concert[c.key]) > 0
  )
    .map((c) => ({ label: c.label, amount: Number(concert[c.key]) }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 4);

  const body = (
    <div className={embedded ? "gap-3 flex flex-col" : "card-body gap-3"}>
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <h2 className="card-title text-lg">{concert.concert_name}</h2>
          <p className="text-base-content/80">{concert.artist}</p>
          <p className="text-sm text-base-content/60">
            {concert.venue} · {concert.city}, {concert.state}
          </p>
          <p className="text-sm">{formatDate(concert.concert_date)}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {concert.genre && (
            <span className="badge badge-ghost badge-sm">{concert.genre}</span>
          )}
          <span className="badge badge-primary badge-lg">
            Fun {concert.fun_rating}/10
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="stat bg-base-200 rounded-box py-2 px-3">
          <div className="stat-title text-xs">Total cost</div>
          <div className="stat-value text-base">{formatCurrency(total)}</div>
        </div>
        <div className="stat bg-base-200 rounded-box py-2 px-3">
          <div className="stat-title text-xs">Cost / hour</div>
          <div className="stat-value text-base">{formatCurrency(cph)}</div>
        </div>
        <div className="stat bg-base-200 rounded-box py-2 px-3">
          <div className="stat-title text-xs">Fun Points / $100</div>
          <div className="stat-value text-base">{funPer100.toFixed(2)}</div>
        </div>
        <div className="stat bg-base-200 rounded-box py-2 px-3">
          <div className="stat-title text-xs">Fun level</div>
          <div className="stat-value text-base text-sm leading-tight">
            {funRatingLabel(concert.fun_rating)}
          </div>
        </div>
      </div>

      {topCategories.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase text-base-content/50 mb-1">
            Main cost categories
          </p>
          <div className="flex flex-wrap gap-2">
            {topCategories.map((c) => (
              <span key={c.label} className="badge badge-outline">
                {c.label}: {formatCurrency(c.amount)}
              </span>
            ))}
          </div>
        </div>
      )}

      {concert.notes?.trim() && (
        <p className="text-sm border-t border-base-300 pt-2">
          <span className="font-medium">Notes: </span>
          {concert.notes}
        </p>
      )}
    </div>
  );

  if (embedded) return body;

  return (
    <article className="card bg-base-100 shadow-md border border-base-300">
      {body}
    </article>
  );
}

