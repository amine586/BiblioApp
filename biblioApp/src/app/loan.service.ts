import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Loan, LoanRequest } from './loan.model';

@Injectable({
  providedIn: 'root'
})
export class LoanService {
  private API_BASE_URL = '/api';

  constructor(private http: HttpClient) {}

  /**
   * Borrow a book (create a loan)
   * POST /api/loans
   */
  borrowBook(bookId: number, userId: number): Observable<Loan> {
    const request: LoanRequest = { bookId, userId };
    return this.http.post<Loan>(`${this.API_BASE_URL}/loans`, request);
  }

  /**
   * Return a book (update loan with return date)
   * PUT /api/loans/{loanId}/return
   */
  returnBook(loanId: number): Observable<Loan> {
    return this.http.put<Loan>(`${this.API_BASE_URL}/loans/${loanId}/return`, {});
  }

  /**
   * Get all loans (admin only)
   * GET /api/loans?active=true
   */
  getAllLoans(activeOnly: boolean = false): Observable<Loan[]> {
    let params = new HttpParams();
    if (activeOnly) {
      params = params.set('active', 'true');
    }
    return this.http.get<Loan[]>(`${this.API_BASE_URL}/loans`, { params });
  }

  /**
   * Get loans for a specific user
   * GET /api/loans/user/{userId}?active=true
   */
  getUserLoans(userId: number, activeOnly: boolean = false): Observable<Loan[]> {
    let params = new HttpParams();
    if (activeOnly) {
      params = params.set('active', 'true');
    }
    return this.http.get<Loan[]>(`${this.API_BASE_URL}/loans/user/${userId}`, { params }).pipe(
      // Ensure we always return an array
      map((res: any) => Array.isArray(res) ? res : (res?.content || [])),
      catchError(() => of([]))
    );
  }

  /**
   * Legacy helpers kept for clarity; both hit the single endpoint with query params
   */
  getUserActiveLoans(userId: number): Observable<Loan[]> {
    return this.getUserLoans(userId, true);
  }

  getUserLoanHistory(userId: number): Observable<Loan[]> {
    return this.getUserLoans(userId, false);
  }

  /**
   * Get loans for a specific book
   * GET /api/loans/book/{bookId}?active=true
   */
  getBookLoans(bookId: number, activeOnly: boolean = false): Observable<Loan[]> {
    let params = new HttpParams();
    if (activeOnly) {
      params = params.set('active', 'true');
    }
    return this.http.get<Loan[]>(`${this.API_BASE_URL}/loans/book/${bookId}`, { params });
  }

  /**
   * Get a specific loan by ID
   * GET /api/loans/{id}
   */
  getLoanById(loanId: number): Observable<Loan> {
    return this.http.get<Loan>(`${this.API_BASE_URL}/loans/${loanId}`);
  }

  /**
   * Format date from backend array format to YYYY-MM-DD
   */
  formatDate(date: string | number[] | null | undefined): string {
    if (!date) return 'N/A';
    if (Array.isArray(date)) {
      return `${date[0]}-${String(date[1]).padStart(2, '0')}-${String(date[2]).padStart(2, '0')}`;
    }
    return date;
  }

  /**
   * Calculate days since borrow
   */
  getDaysSinceBorrow(borrowDate: string | number[]): number {
    const formatted = this.formatDate(borrowDate);
    if (formatted === 'N/A') return 0;
    
    const borrow = new Date(formatted);
    const today = new Date();
    const diffTime = today.getTime() - borrow.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
}

