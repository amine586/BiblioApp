# Loan Management System - Backend Integration Guide

## Overview
This document explains the loan/borrow management system integration between the Angular frontend and Java Spring Boot backend.

## Backend Endpoints Required

### 1. Create a Loan (Borrow a Book)
```
POST /api/loans
Content-Type: application/json

Request Body:
{
  "bookId": 1,
  "userId": 2
}

Response (201 Created):
{
  "id": 1,
  "bookId": 1,
  "userId": 2,
  "bookTitle": "Book Title",
  "bookAuthor": "Author Name",
  "bookImageUrl": "/api/books/images/book1.jpg",
  "userName": "John Doe",
  "userEmail": "john@example.com",
  "borrowDate": "2026-01-10",  // or [2026, 1, 10]
  "returnDate": null,
  "dueDate": "2026-02-10",     // or [2026, 2, 10]
  "status": "BORROWED",
  "fine": 0.0
}
```

### 2. Return a Book
```
PUT /api/loans/{loanId}/return
Content-Type: application/json

Response (200 OK):
{
  "id": 1,
  "bookId": 1,
  "userId": 2,
  "bookTitle": "Book Title",
  "bookAuthor": "Author Name",
  "borrowDate": "2026-01-10",
  "returnDate": "2026-01-15",  // Set to today's date
  "dueDate": "2026-02-10",
  "status": "RETURNED",
  "fine": 0.0
}
```

### 3. Get All Loans (Admin Only)
```
GET /api/loans
Authorization: Bearer {jwt_token}

Response (200 OK):
[
  {
    "id": 1,
    "bookId": 1,
    "userId": 2,
    "bookTitle": "Book Title",
    "bookAuthor": "Author Name",
    "userName": "John Doe",
    "userEmail": "john@example.com",
    "borrowDate": "2026-01-10",
    "returnDate": null,
    "dueDate": "2026-02-10",
    "status": "BORROWED",
    "fine": 0.0
  },
  ...
]
```

### 4. Get User's Active Loans
```
GET /api/loans/user/{userId}/active
Authorization: Bearer {jwt_token}

Response (200 OK):
[
  {
    "id": 1,
    "bookId": 1,
    "userId": 2,
    "bookTitle": "Book Title",
    "bookAuthor": "Author Name",
    "bookImageUrl": "/api/books/images/book1.jpg",
    "borrowDate": "2026-01-10",
    "returnDate": null,
    "dueDate": "2026-02-10",
    "status": "BORROWED",
    "fine": 0.0
  }
]
```

### 5. Get User's Loan History
```
GET /api/loans/user/{userId}/history
Authorization: Bearer {jwt_token}

Response (200 OK):
[
  {
    "id": 1,
    "bookId": 1,
    "userId": 2,
    "bookTitle": "Book Title",
    "bookAuthor": "Author Name",
    "bookImageUrl": "/api/books/images/book1.jpg",
    "borrowDate": "2026-01-05",
    "returnDate": "2026-01-08",
    "dueDate": "2026-02-05",
    "status": "RETURNED",
    "fine": 0.0
  },
  {
    "id": 2,
    "bookId": 3,
    "userId": 2,
    "bookTitle": "Another Book",
    "bookAuthor": "Another Author",
    "borrowDate": "2026-01-10",
    "returnDate": null,
    "dueDate": "2026-02-10",
    "status": "BORROWED",
    "fine": 0.0
  }
]
```

### 6. Check if User Has Active Loan for a Book
```
GET /api/loans/check?userId={userId}&bookId={bookId}
Authorization: Bearer {jwt_token}

Response (200 OK):
true  // or false
```

### 7. Get Active Loan for User and Book
```
GET /api/loans/active?userId={userId}&bookId={bookId}
Authorization: Bearer {jwt_token}

Response (200 OK):
{
  "id": 1,
  "bookId": 1,
  "userId": 2,
  "bookTitle": "Book Title",
  "borrowDate": "2026-01-10",
  "returnDate": null,
  "dueDate": "2026-02-10",
  "status": "BORROWED",
  "fine": 0.0
}

// or null if no active loan exists
```

## Backend Model Structure

### Loan Entity
```java
@Entity
@Table(name = "loans")
public class Loan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Column(name = "borrow_date", nullable = false)
    private LocalDate borrowDate;
    
    @Column(name = "return_date")
    private LocalDate returnDate;
    
    @Column(name = "due_date")
    private LocalDate dueDate;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LoanStatus status; // BORROWED, RETURNED, OVERDUE
    
    @Column(name = "fine")
    private Double fine;
    
    // Getters and setters
}

public enum LoanStatus {
    BORROWED,
    RETURNED,
    OVERDUE
}
```

### Loan DTO (for API responses)
```java
public class LoanDTO {
    private Long id;
    private Long bookId;
    private Long userId;
    private String bookTitle;
    private String bookAuthor;
    private String bookImageUrl;
    private String userName;
    private String userEmail;
    private LocalDate borrowDate;
    private LocalDate returnDate;
    private LocalDate dueDate;
    private LoanStatus status;
    private Double fine;
    
    // Getters and setters
}
```

## Business Logic Requirements

### When Creating a Loan:
1. **Check book availability**: Verify `numberOfCopies > 0` for the book
2. **Check user doesn't already have this book**: One active loan per book per user
3. **Decrement `numberOfCopies`** of the book by 1
4. **Set borrowDate**: Current date
5. **Calculate dueDate**: Current date + loan period (e.g., 14 or 30 days)
6. **Set status**: `BORROWED`
7. **Include book details**: title, author, imageUrl in response

### When Returning a Book:
1. **Find the active loan** by loanId
2. **Set returnDate**: Current date
3. **Calculate fine** if overdue: `(returnDate - dueDate) * dailyFineRate`
4. **Update status**: `RETURNED` (or `OVERDUE` if returned late)
5. **Increment `numberOfCopies`** of the book by 1

### Status Management:
- **BORROWED**: Book is currently borrowed, returnDate is null
- **RETURNED**: Book has been returned, returnDate is set
- **OVERDUE**: Book not returned by dueDate (can be calculated dynamically or updated by scheduled job)

## Security Considerations

1. **Authentication**: All endpoints require valid JWT token
2. **Authorization**: 
   - Users can only borrow books for themselves
   - Users can only view their own loans
   - Admin can view all loans
3. **Validation**:
   - Verify user exists and is authenticated
   - Verify book exists and is available
   - Prevent borrowing if user already has active loan for same book

## Error Responses

### Book Not Available (409 Conflict)
```json
{
  "code": 409,
  "message": "Book is not available for borrowing",
  "data": null
}
```

### Already Borrowed (400 Bad Request)
```json
{
  "code": 400,
  "message": "User already has an active loan for this book",
  "data": null
}
```

### Loan Not Found (404 Not Found)
```json
{
  "code": 404,
  "message": "Loan not found",
  "data": null
}
```

## Database Schema

```sql
CREATE TABLE loans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    borrow_date DATE NOT NULL,
    return_date DATE,
    due_date DATE,
    status VARCHAR(20) NOT NULL,
    fine DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (book_id) REFERENCES books(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_loans_user_id ON loans(user_id);
CREATE INDEX idx_loans_book_id ON loans(book_id);
CREATE INDEX idx_loans_status ON loans(status);
```

## Frontend Integration

The frontend sends requests via `LoanService`:
- All requests go through Angular's `HttpClient`
- Proxy configuration routes `/api/*` to backend
- JWT token automatically added by `AuthInterceptor`

The user interface includes:
- **Book List**: Borrow/Return buttons based on loan status
- **My Loans Page**: View active loans and history
- **Admin Dashboard**: (optional) View all loans

## Testing Checklist

- [ ] User can borrow an available book
- [ ] User cannot borrow a book they already have
- [ ] User cannot borrow when no copies available
- [ ] Book's numberOfCopies decrements on borrow
- [ ] Book's numberOfCopies increments on return
- [ ] User can return a borrowed book
- [ ] Return date is set correctly
- [ ] Fine is calculated for overdue books
- [ ] User can view their active loans
- [ ] User can view their loan history
- [ ] Admin can view all loans
- [ ] JWT authentication works on all endpoints
