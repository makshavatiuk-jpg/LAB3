export const BOOK_CATEGORIES: readonly string[] = [
  'Українська література',
  'Класика',
  'Дитячі',
  'Фантастика',
  'Документалістика',
];

export interface Book {
  id?: number;
  title: string;
  author: string;
  category: string;
  year: number;
  description: string;
  cover: string;
  stock: number;
}

export interface BookOfTheDay {
  title: string;
  author: string;
  year?: number;
}
