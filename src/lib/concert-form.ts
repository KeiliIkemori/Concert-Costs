import type { Concert } from "./types";
import type { ConcertFormDetails } from "@/components/AddConcertForm";
import { DEFAULT_GENRE } from "./genres";

export type ConcertCostForm = {
  ticket_cost: string;
  ticket_fees: string;
  parking_cost: string;
  food_drink_cost: string;
  merchandise_cost: string;
  lodging_cost: string;
  travel_cost: string;
  other_cost: string;
};

export function concertToFormValues(concert: Concert): {
  details: ConcertFormDetails;
  costs: ConcertCostForm;
  funRating: number;
} {
  return {
    details: {
      concert_name: concert.concert_name,
      artist: concert.artist,
      venue: concert.venue,
      city: concert.city,
      state: concert.state,
      concert_date: concert.concert_date,
      distance_from_home: String(concert.distance_from_home),
      hours_at_event: String(concert.hours_at_event),
      genre: concert.genre || DEFAULT_GENRE,
      notes: concert.notes,
    },
    costs: {
      ticket_cost: String(concert.ticket_cost),
      ticket_fees: String(concert.ticket_fees),
      parking_cost: String(concert.parking_cost),
      food_drink_cost: String(concert.food_drink_cost),
      merchandise_cost: String(concert.merchandise_cost),
      lodging_cost: String(concert.lodging_cost),
      travel_cost: String(concert.travel_cost),
      other_cost: String(concert.other_cost),
    },
    funRating: concert.fun_rating,
  };
}
