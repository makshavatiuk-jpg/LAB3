import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Book } from '../models/book.model';
import { BooksService } from './books.service';

describe('BooksService', () => {
  let service: BooksService;
  let httpMock: HttpTestingController;

  const sampleBooks: Book[] = [
    {
      id: 1,
      title: 'Кобзар',
      author: 'Тарас Шевченко',
      category: 'Українська література',
      year: 1840,
      description: 'Вірші',
      cover: 'https://example.com/1.jpg',
      stock: 5,
    },
    {
      id: 2,
      title: 'Маленький принц',
      author: 'Антуан де Сент-Екзюпері',
      category: 'Класика',
      year: 1943,
      description: 'Казка',
      cover: 'https://example.com/2.jpg',
      stock: 7,
    },
  ];

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(BooksService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should list books from books.json', () => {
    service.list().subscribe((books) => expect(books.length).toBe(2));

    const request = httpMock.expectOne('books.json');
    expect(request.request.method).toBe('GET');
    request.flush(sampleBooks);
  });

  it('should accept the books wrapper from books.json', () => {
    service.list().subscribe((books) => expect(books.length).toBe(2));

    httpMock.expectOne('books.json').flush({ books: sampleBooks });
  });

  it('should create a book and save it locally', () => {
    let created: Book | null = null;

    service.create(sampleBooks[0]).subscribe((book) => (created = book));

    expect(created).not.toBeNull();
    expect(created!.title).toBe('Кобзар');
    expect(created!.id).toBeDefined();
    expect(localStorage.getItem('slovo-books-state')).toContain('Кобзар');
  });
});
