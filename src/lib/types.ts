export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  genre: string;
  notes: string;
  created_at: string;
};

export type ConcertInsert = Omit<Concert, "id" | "created_at">;

export type BucketListStatus = "active" | "crossed_off" | "moved_to_upcoming";

export type BucketListItem = {
  id: string;
  user_id: string;
  artist: string;
  concert_name: string;
  venue: string;
  city: string;
  state: string;
  target_date: string | null;
  notes: string;
  status: BucketListStatus;
  crossed_off_at: string | null;
  created_at: string;
};

export type UpcomingConcert = {
  id: string;
  user_id: string;
  bucket_list_id: string | null;
  artist: string;
  concert_name: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string | null;
  genre: string;
  notes: string;
  created_at: string;
};
