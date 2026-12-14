// Filter + sort values chosen in the filter bar
export interface TripFilter {
  destination?: string;
  fromDate?: string;
  toDate?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'date' | 'price';
  sortDir?: 'asc' | 'desc';
}