// שורה אחת מההיסטוריה של המשתמש (UserHistoryDto)
// GET api/users/{id}/history - כל ההזמנות, גם שעברו וגם שבוטלו
export interface BookingHistory {
  bookingId: number;
  createdAt: string;
  people: number;
  tripId: number;
  tripName: string;
  destination: string;
  tripDate: string;
  pricePerPerson: number;
  totalPrice: number;
  isPast: boolean;                   // הטיול כבר היה
  status: 'Active' | 'Cancelled';
  cancelledAt?: string | null;
}
