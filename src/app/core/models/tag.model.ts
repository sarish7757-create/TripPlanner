// התגיות הקבועות בשרת (DataContext - HasData). אין להן endpoint, לכן הרשימה כאן
export interface Tag {
  id: number;
  name: string;
}

export const TAGS: Tag[] = [
  { id: 1, name: 'Family' },
  { id: 2, name: 'Hard' },
  { id: 3, name: 'Accessible' },
  { id: 4, name: 'City Break' },
  { id: 5, name: 'Nature' },
  { id: 6, name: 'Food and Culture' },
];
