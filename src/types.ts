export interface ItineraryDay {
  id?: string;
  package_id?: string;
  day_number: number;
  title: string;
  description: string;
}

export interface Inclusion {
  id?: string;
  package_id?: string;
  text: string;
}

export interface Exclusion {
  id?: string;
  package_id?: string;
  text: string;
}

export interface TravelPackage {
  id: string;
  slug: string;
  title: string;
  category: string;
  duration: string;
  price: number;
  highlight: string;
  overview: string;
  best_time: string;
  pickup_point: string;
  group_size: string;
  image_url: string;
  offer?: string;
  created_at?: string;
  updated_at?: string;
  itinerary?: ItineraryDay[];
  inclusions?: Inclusion[];
  exclusions?: Exclusion[];
}

export interface Booking {
  id: string;
  name: string;
  phone: string;
  email: string;
  package_id: string | null;
  package_title?: string;
  date_from: string;
  date_to: string;
  adults: number;
  children: number;
  budget_range: string;
  pickup_location: string;
  notes: string;
  status: "enquiry" | "pending_payment" | "confirmed";
  created_at?: string;
}
