// One trip (TripDto)
export interface Trip {
  id: number;
  name: string;
  destination: string;
  date: string;
  price: number;
  maxPeople: number;
  description?: string | null;
  imageUrl?: string | null;
  registeredCount: number;
  availableSeats: number;
  isPast: boolean;
  isRegistrationClosed: boolean;
  tags: string[];
}

// One page of trips (TripPageDto)
export interface TripPage {
  items: Trip[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Body for POST / PUT api/trips (CreateTripDto)
export interface CreateTripRequest {
  name: string;
  destination: string;
  date: string;
  price: number;
  maxPeople: number;
  description?: string | null;
  imageUrl?: string | null;
  tagIds: number[];
}