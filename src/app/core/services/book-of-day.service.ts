import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { BookOfTheDay } from '../models/book.model';

interface OpenLibraryResponse {
  docs?: Array<{
    title?: string;
    author_name?: string[];
    first_publish_year?: number;
  }>;
}

@Injectable({ providedIn: 'root' })
export class BookOfDayService {
  private readonly http = inject(HttpClient);
  private readonly url =
    'https://openlibrary.org/search.json?q=Ukrainian%20literature&limit=1&fields=title,author_name,first_publish_year';

  load(): Observable<BookOfTheDay> {
    return this.http.get<OpenLibraryResponse>(this.url).pipe(
      map((response) => {
        const doc = response.docs?.[0];

        if (!doc) {
          return { title: 'Кобзар', author: 'Тарас Шевченко', year: 1840 };
        }

        return {
          title: doc.title || 'Кобзар',
          author: doc.author_name?.[0] || 'Тарас Шевченко',
          year: doc.first_publish_year,
        };
      }),
    );
  }
}
