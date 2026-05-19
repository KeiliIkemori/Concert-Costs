import type { Concert } from "./types";

export function totalCost(c: Pick<
  Concert,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>): number {
  return (
    Number(c.ticket_cost) +
    Number(c.ticket_fees) +
    Number(c.parking_cost) +
    Number(c.food_drink_cost) +
    Number(c.merchandise_cost) +
    Number(c.lodging_cost) +
    Number(c.travel_cost) +
    Number(c.other_cost)
  );
}

export function costPerHour(c: Concert): number {
  const total = totalCost(c);
  const hours = Number(c.hours_at_event);
  if (hours <= 0) return 0;
  return total / hours;
}

/** Fun rating divided by total cost, scaled per $100 spent. */
export function funPointsPer100(c: Concert): number {
  const total = totalCost(c);
  if (total <= 0) return 0;
  return (Number(c.fun_rating) / total) * 100;
}

export const COST_CATEGORIES = [
  { key: "ticket_cost" as const, label: "Tickets" },
  { key: "ticket_fees" as const, label: "Ticket fees" },
  { key: "parking_cost" as const, label: "Parking" },
  { key: "food_drink_cost" as const, label: "Food & drink" },
  { key: "merchandise_cost" as const, label: "Merchandise" },
  { key: "lodging_cost" as const, label: "Hotel / lodging" },
  { key: "travel_cost" as const, label: "Travel / gas" },
  { key: "other_cost" as const, label: "Other" },
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function funRatingLabel(rating: number): string {
  if (rating <= 1) return "Terrible Time";
  if (rating >= 10) return "Best Time Ever";
  return `${rating} / 10`;
}
