// One booking (BookingDto)
export interface Booking {
  id: number;
  userId: string;
  people: number;
  createdAt: string;
  tripId: number;
  tripName: string;
  destination: string;
  tripDate: string;
  pricePerPerson: number;
  totalPrice: number;
}

// Body for POST api/bookings (CreateBookingDto)
export interface CreateBookingRequest {
  userId: string;
  tripId: number;
  people: number;
}