import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, timeout, catchError, throwError } from 'rxjs';
import { Book } from './book.model';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private readonly API_BASE_URL = '/api';

  constructor(private http: HttpClient) {}

  /**
   * Retrieves all books from the backend
   * GET /api/books
   */
  getAllBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.API_BASE_URL}/books`).pipe(
      timeout(10000), // 10 second timeout
      catchError(error => throwError(() => error))
    );
  }

  /**
   * Retrieves a single book by its ID
   * GET /api/books/{id}
   */
  getBookById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.API_BASE_URL}/books/${id}`);
  }

  /**
   * Creates a new book with optional image
   * POST /api/books (multipart/form-data)
   */
  createBook(bookData: Omit<Book, 'id'>, imageFile?: File): Observable<Book> {
    const formData = new FormData();
    formData.append('book', JSON.stringify(bookData));
    
    if (imageFile) {
      formData.append('image', imageFile, imageFile.name);
    }

    return this.http.post<Book>(`${this.API_BASE_URL}/books`, formData);
  }

  /**
   * Updates an existing book with optional new image
   * PUT /api/books/{id} (multipart/form-data)
   * Sends all required fields + optional new image
   * IMPORTANT: Never sends imageUrl; only sends imagePath if a new image is uploaded
   */
  updateBook(updatedBook: Book, imageFile?: File, originalBook?: Book): Observable<Book> {
    const formData = new FormData();
    
    // ALWAYS send all required fields - backend validates everything
    // Only exclude imageUrl (frontend-only property)
    const bookData: any = {
      id: updatedBook.id,
      title: updatedBook.title,
      author: updatedBook.author,
      isbn: updatedBook.isbn,
      category: updatedBook.category,
      publicationDate: updatedBook.publicationDate,
      numberOfCopies: updatedBook.numberOfCopies
    };
    
    formData.append('book', JSON.stringify(bookData));
    
    // Only add image if a new file is provided
    if (imageFile) {
      formData.append('image', imageFile, imageFile.name);
    }
    
    return this.http.put<Book>(`${this.API_BASE_URL}/books/${updatedBook.id}`, formData);
  }

  /**
   * Deletes a book by its ID
   * DELETE /api/books/{id}
   */
  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/books/${id}`);
  }

  /**
   * Search books by title, author, or ISBN
   * GET /api/books/search
   */
  searchBooks(params: { title?: string; author?: string; isbn?: string }): Observable<Book[]> {
    let httpParams = new HttpParams();
    if (params.title) httpParams = httpParams.set('title', params.title);
    if (params.author) httpParams = httpParams.set('author', params.author);
    if (params.isbn) httpParams = httpParams.set('isbn', params.isbn);

    return this.http.get<Book[]>(`${this.API_BASE_URL}/books/search`, { params: httpParams });
  }

  /**
   * Filter books by category and availability
   * GET /api/books/filter
   */
  filterBooks(params: { category?: string; available?: boolean }): Observable<Book[]> {
    let httpParams = new HttpParams();
    if (params.category) httpParams = httpParams.set('category', params.category);
    if (params.available !== undefined) httpParams = httpParams.set('available', params.available.toString());

    return this.http.get<Book[]>(`${this.API_BASE_URL}/books/filter`, { params: httpParams });
  }

  /**
   * Get total number of books
   * GET /api/books/stats/total
   */
  getTotalBooksCount(): Observable<{ total: number }> {
    return this.http.get<{ total: number }>(`${this.API_BASE_URL}/books/stats/total`);
  }
}
