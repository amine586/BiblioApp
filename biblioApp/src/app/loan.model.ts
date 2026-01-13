/**
 * Loan Model - Represents a book loan/borrow
 * Matches the LoanDto from the backend
 */
export interface Loan {
  id: number;
  userId: number;
  userEmail: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookImageUrl: string;
  borrowDate: string;  // ISO DateTime format: "2026-01-11T10:30:00"
  returnDate: string | null;  // ISO DateTime or null if still active
  active: boolean;  // true if book not yet returned
}

/**
 * Loan request DTO for creating a new loan
 */
export interface LoanRequest {
  bookId: number;
  userId: number;
}

