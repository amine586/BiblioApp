# API Endpoints Documentation

This document outlines the REST API endpoints provided by the backend application, how an Angular frontend can interact with them, and the data transfer formats.

## 1. Book Model

The primary data model used in this API is `Book`, which has the following structure:

```json
{
  "id": Long,         // Unique identifier for the book (auto-generated for new books, required for updates/deletes)
  "title": String,    // The title of the book
  "author": String,   // The author of the book
  "isbn": String,     // International Standard Book Number
  "category": String, // The category of the book (e.g., "Fiction", "Science")
  "publicationDate": [Integer, Integer, Integer], // Publication date as [year, month, day]
  "numberOfCopies": Integer, // Number of available copies
  "imagePath": String // Path to the book's image, typically a filename on the server
}
```

## 2. Endpoints

All endpoints are prefixed with `/api` (assuming a standard deployment where the WAR is deployed under a root context like `/api`). The base path for book-related operations is `/api/books`.

### 2.1. Get All Books

-   **URL:** `/api/books`
-   **Method:** `GET`
-   **Description:** Retrieves a list of all books available in the system.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON array of `Book` objects.
    ```json
    [
      { "id": 1, "title": "The Hitchhiker's Guide to the Galaxy", "author": "Douglas Adams", "imagePath": "galaxy.jpg" },
      { "id": 2, "title": "Pride and Prejudice", "author": "Jane Austen", "imagePath": "pride.png" }
    ]
    ```

### 2.2. Get Book by ID

-   **URL:** `/api/books/{id}`
-   **Method:** `GET`
-   **Description:** Retrieves a single book by its unique identifier.
-   **Path Parameters:**
    -   `id` (Long, required): The ID of the book to retrieve.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON object representing the requested `Book`.
    ```json
    { "id": 1, "title": "The Hitchhiker's Guide to the Galaxy", "author": "Douglas Adams", "imagePath": "galaxy.jpg" }
    ```
    -   `404 Not Found`: If no book with the given ID exists.

### 2.3. Create New Book

-   **URL:** `/api/books`
-   **Method:** `POST`
-   **Consumes:** `multipart/form-data`
-   **Description:** Adds a new book to the system, optionally with an associated image. The `id` field in the book JSON part is typically ignored or can be omitted, as the backend will generate it.
-   **Request Body:** `multipart/form-data` with two parts:
    -   `book` (required): A JSON string representing the `Book` object.
        ```json
        {
          "title": "New Book Title",
          "author": "New Author Name"
        }
        ```
    -   `image` (optional): The binary content of an image file.
-   **Response:**
    -   `201 Created`: The newly created `Book` object, including its generated `id` and `imagePath`.
    ```json
    { "id": 3, "title": "New Book Title", "author": "New Author Name", "imagePath": "new_book_image.jpg" }
    ```
    -   `400 Bad Request`: If the `book` part is missing, invalid, or other validation errors occur.
    -   `500 Internal Server Error`: If there's an issue processing the image or saving the book.

### 2.4. Update Existing Book

-   **URL:** `/api/books/{id}`
-   **Method:** `PUT`
-   **Consumes:** `multipart/form-data`
-   **Description:** Updates an existing book, optionally with a new image. The `id` from the path parameter is used to identify the book. The `id` in the `book` JSON part must match the path `id`. If a new `image` part is provided, the old image will be deleted.
-   **Path Parameters:**
    -   `id` (Long, required): The ID of the book to update.
-   **Request Body:** `multipart/form-data` with two parts:
    -   `book` (required): A JSON string representing the `Book` object with updated fields. The `id` field must be present and match the path parameter `id`.
        ```json
        {
          "id": 1,
          "title": "Updated Title",
          "author": "Updated Author"
        }
        ```
    -   `image` (optional): The binary content of a new image file.
-   **Response:**
    -   `200 OK`: The updated `Book` object.
    ```json
    { "id": 1, "title": "Updated Title", "author": "Updated Author", "imagePath": "updated_image.png" }
    ```
    -   `400 Bad Request`: If the `book` part is invalid, `id`s don't match, or other validation errors.
    -   `404 Not Found`: If no book with the given `id` exists to update.
    -   `500 Internal Server Error`: If there's an issue processing the image or updating the book.

### 2.5. Delete Book by ID

-   **URL:** `/api/books/{id}`
-   **Method:** `DELETE`
-   **Description:** Deletes a book from the system by its unique identifier. If an image is associated with the book, it will also be deleted.
-   **Path Parameters:**
    -   `id` (Long, required): The ID of the book to delete.
-   **Request Body:** None
-   **Response:**
    -   `204 No Content`: If the book was successfully deleted.
    -   `404 Not Found`: If no book with the given ID exists.
    -   `500 Internal Server Error`: If there's an issue deleting the book or its associated image.

### 2.6. Search Books

-   **URL:** `/api/books/search`
-   **Method:** `GET`
-   **Description:** Searches for books based on title, author, or ISBN. All query parameters are optional; if multiple are provided, they are typically combined with an `AND` operation.
-   **Query Parameters:**
    -   `title` (String, optional): Part of the book's title to search for.
    -   `author` (String, optional): Part of the book's author to search for.
    -   `isbn` (String, optional): The ISBN of the book to search for.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON array of `Book` objects matching the search criteria.
    ```json
    [
      { "id": 4, "title": "The Lord of the Rings", "author": "J.R.R. Tolkien", "imagePath": "lotr.jpg" }
    ]
    ```

### 2.7. Filter Books

-   **URL:** `/api/books/filter`
-   **Method:** `GET`
-   **Description:** Filters books based on category and availability status.
-   **Query Parameters:**
    -   `category` (String, optional): The category of books to filter by.
    -   `available` (Boolean, optional): Filter by availability status (e.g., `true` for available, `false` for not available).
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON array of `Book` objects matching the filter criteria.
    ```json
    [
      { "id": 5, "title": "Foundation", "author": "Isaac Asimov", "imagePath": "foundation.jpg" }
    ]
    ```

### 2.8. Get Total Number of Books

-   **URL:** `/api/books/stats/total`
-   **Method:** `GET`
-   **Description:** Retrieves the total count of books in the system.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON object containing the total count.
    ```json
    { "total": 10 }
    ```

## 3. Frontend (Angular) Interaction Guide

An Angular application can interact with these endpoints using its `HttpClient` module.

### 3.1. General Considerations

-   **Base URL:** Define a base URL for your API, e.g., `const API_BASE_URL = 'http://localhost:8080/api';` (adjust port and context path as needed).
-   **Content-Type:** For `POST` and `PUT` requests involving `multipart/form-data`, Angular's `HttpClient` will automatically set the `Content-Type` header when sending `FormData`.
-   **Error Handling:** Always implement proper error handling using `catchError` and `throwError` from RxJS.

### 3.2. Example: Fetch All Books

```typescript
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.model'; // Assuming you have a Book interface/class

// ... inside a service or component
constructor(private http: HttpClient) {}

getAllBooks(): Observable<Book[]> {
  return this.http.get<Book[]>(`${API_BASE_URL}/books`);
}
```

### 3.3. Example: Create a New Book with Optional Image

```typescript
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.model';

// Assuming Book has properties id, title, author, imagePath
interface NewBookData {
  title: string;
  author: string;
}

// ... inside a service or component
constructor(private http: HttpClient) {}

createBook(bookData: NewBookData, imageFile?: File): Observable<Book> {
  const formData = new FormData();
  formData.append('book', JSON.stringify(bookData)); // Book data as JSON string

  if (imageFile) {
    formData.append('image', imageFile, imageFile.name); // Image file
  }

  // HttpClient automatically sets Content-Type to multipart/form-data
  return this.http.post<Book>(`${API_BASE_URL}/books`, formData);
}
```

### 3.4. Example: Update an Existing Book with Optional New Image

```typescript
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.model';

// ... inside a service or component
constructor(private http: HttpClient) {}

updateBook(updatedBook: Book, imageFile?: File): Observable<Book> {
  const formData = new FormData();
  formData.append('book', JSON.stringify(updatedBook)); // Updated book data as JSON string

  if (imageFile) {
    formData.append('image', imageFile, imageFile.name); // New image file
  }

  // 'id' is required in the updatedBook object and in the path
  return this.http.put<Book>(`${API_BASE_URL}/books/${updatedBook.id}`, formData);
}
```

### 3.5. Example: Delete a Book

```typescript
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// ... inside a service or component
constructor(private http: HttpClient) {}

deleteBook(id: number): Observable<void> {
  return this.http.delete<void>(`${API_BASE_URL}/books/${id}`);
}
```

### 3.6. Example: Search Books

```typescript
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.model';

interface BookSearchParams {
  title?: string;
  author?: string;
  isbn?: string;
}

// ... inside a service or component
constructor(private http: HttpClient) {}

searchBooks(params: BookSearchParams): Observable<Book[]> {
  let httpParams = new HttpParams();
  if (params.title) {
    httpParams = httpParams.set('title', params.title);
  }
  if (params.author) {
    httpParams = httpParams.set('author', params.author);
  }
  if (params.isbn) {
    httpParams = httpParams.set('isbn', params.isbn);
  }

  return this.http.get<Book[]>(`${API_BASE_URL}/books/search`, { params: httpParams });
}
```

### 3.7. Example: Filter Books

```typescript
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.model';

interface BookFilterParams {
  category?: string;
  available?: boolean;
}

// ... inside a service or component
constructor(private http: HttpClient) {}

filterBooks(params: BookFilterParams): Observable<Book[]> {
  let httpParams = new HttpParams();
  if (params.category) {
    httpParams = httpParams.set('category', params.category);
  }
  if (params.available !== undefined) {
    httpParams = httpParams.set('available', params.available.toString());
  }

  return this.http.get<Book[]>(`${API_BASE_URL}/books/filter`, { params: httpParams });
}
```

### 3.8. Example: Get Total Number of Books

```typescript
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// ... inside a service or component
constructor(private http: HttpClient) {}

getTotalBooksCount(): Observable<{ total: number }> {
  return this.http.get<{ total: number }>(`${API_BASE_URL}/books/stats/total`);
}
```

## 4. Data Transfer

Data between the Angular frontend and the Java backend is transferred primarily using **JSON (JavaScript Object Notation)** for standard GET requests and within **multipart/form-data** for POST/PUT operations involving file uploads.

-   **Frontend to Backend (Request Body for POST/PUT):**
    -   When sending data for `POST` or `PUT` requests that involve file uploads, the Angular application will construct a `FormData` object.
    -   The `Book` data itself will be serialized into a JSON string and appended as a form field (e.g., `formData.append('book', JSON.stringify(bookObject))`).
    -   The image file (if present) will be appended as another form field (e.g., `formData.append('image', imageFile, imageFile.name)`).
    -   Angular's `HttpClient` will automatically set the `Content-Type` header to `multipart/form-data` with the appropriate boundary.

-   **Frontend to Backend (Request Body for other methods):** For requests not involving file uploads (e.g., simple `POST`/`PUT` if they were `application/json`), the Angular application would serialize a JavaScript object into a JSON string and send it as the request body with `Content-Type: application/json`.

-   **Backend to Frontend (Response Body):** The Java backend will serialize its Java objects (e.g., `Book`, `List<Book>`, or simple counts) into JSON strings and send them as the response body. Angular's `HttpClient` will automatically parse these JSON strings into JavaScript objects.

## 5. Loan System Endpoints

The loan management system allows users to borrow and return books. All endpoints are prefixed with `/api/loans`.

### 5.1. Loan Model

The `LoanDto` object returned by the API has the following structure:

```json
{
  "id": Long,                    // Unique identifier for the loan
  "userId": Long,                // ID of the user who borrowed the book
  "userEmail": String,           // Email of the user
  "bookId": Long,                // ID of the borrowed book
  "bookTitle": String,           // Title of the borrowed book
  "bookAuthor": String,          // Author of the borrowed book
  "bookImageUrl": String,        // Full URL to the book's image
  "borrowDate": "2026-01-11T10:30:00",  // When the book was borrowed (ISO DateTime)
  "returnDate": "2026-01-15T14:20:00",  // When the book was returned (null if still active)
  "active": Boolean              // true if book not yet returned, false otherwise
}
```

### 5.2. Borrow a Book (Create Loan)

-   **URL:** `/api/loans`
-   **Method:** `POST`
-   **Description:** Creates a new loan record when a user borrows a book. Validates availability and prevents duplicate active loans.
-   **Request Body:**
    ```json
    {
      "userId": 1,
      "bookId": 2
    }
    ```
-   **Response:**
    -   `201 Created`: The newly created loan object.
    ```json
    {
      "id": 5,
      "userId": 1,
      "userEmail": "user@example.com",
      "bookId": 2,
      "bookTitle": "The Great Gatsby",
      "bookAuthor": "F. Scott Fitzgerald",
      "bookImageUrl": "http://localhost:8080/api/books/images/gatsby.jpg",
      "borrowDate": "2026-01-11T10:30:00",
      "returnDate": null,
      "active": true
    }
    ```
    -   `400 Bad Request`: If userId/bookId are missing, book is unavailable, or user already has an active loan for this book.
    ```json
    {
      "message": "No copies available for borrowing"
    }
    ```
    -   `404 Not Found`: If the user or book doesn't exist.
    ```json
    {
      "message": "Book not found"
    }
    ```

### 5.3. Return a Book

-   **URL:** `/api/loans/{id}/return`
-   **Method:** `PUT`
-   **Description:** Marks a loan as returned by setting the return date and updating book availability.
-   **Path Parameters:**
    -   `id` (Long, required): The ID of the loan to return.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: The updated loan object with `returnDate` set and `active` set to `false`.
    ```json
    {
      "id": 5,
      "userId": 1,
      "userEmail": "user@example.com",
      "bookId": 2,
      "bookTitle": "The Great Gatsby",
      "bookAuthor": "F. Scott Fitzgerald",
      "bookImageUrl": "http://localhost:8080/api/books/images/gatsby.jpg",
      "borrowDate": "2026-01-11T10:30:00",
      "returnDate": "2026-01-15T14:20:00",
      "active": false
    }
    ```
    -   `400 Bad Request`: If the book was already returned.
    ```json
    {
      "message": "Book already returned"
    }
    ```
    -   `404 Not Found`: If the loan doesn't exist.
    ```json
    {
      "message": "Loan not found"
    }
    ```

### 5.4. Get All Loans

-   **URL:** `/api/loans`
-   **Method:** `GET`
-   **Description:** Retrieves all loans in the system, optionally filtered to show only active loans.
-   **Query Parameters:**
    -   `active` (Boolean, optional): If `true`, returns only active (unreturned) loans. If `false` or omitted, returns all loans.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON array of loan objects.
    ```json
    [
      {
        "id": 5,
        "userId": 1,
        "userEmail": "user@example.com",
        "bookId": 2,
        "bookTitle": "The Great Gatsby",
        "bookAuthor": "F. Scott Fitzgerald",
        "bookImageUrl": "http://localhost:8080/api/books/images/gatsby.jpg",
        "borrowDate": "2026-01-11T10:30:00",
        "returnDate": null,
        "active": true
      }
    ]
    ```

### 5.5. Get Loan by ID

-   **URL:** `/api/loans/{id}`
-   **Method:** `GET`
-   **Description:** Retrieves a specific loan by its ID.
-   **Path Parameters:**
    -   `id` (Long, required): The ID of the loan to retrieve.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: The loan object.
    ```json
    {
      "id": 5,
      "userId": 1,
      "userEmail": "user@example.com",
      "bookId": 2,
      "bookTitle": "The Great Gatsby",
      "bookAuthor": "F. Scott Fitzgerald",
      "bookImageUrl": "http://localhost:8080/api/books/images/gatsby.jpg",
      "borrowDate": "2026-01-11T10:30:00",
      "returnDate": null,
      "active": true
    }
    ```
    -   `404 Not Found`: If the loan doesn't exist.
    ```json
    {
      "message": "Loan not found"
    }
    ```

### 5.6. Get Loans by User

-   **URL:** `/api/loans/user/{userId}`
-   **Method:** `GET`
-   **Description:** Retrieves all loans for a specific user, optionally filtered to show only active loans.
-   **Path Parameters:**
    -   `userId` (Long, required): The ID of the user.
-   **Query Parameters:**
    -   `active` (Boolean, optional): If `true`, returns only active loans for this user.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON array of loan objects for the specified user.
    ```json
    [
      {
        "id": 5,
        "userId": 1,
        "userEmail": "user@example.com",
        "bookId": 2,
        "bookTitle": "The Great Gatsby",
        "bookAuthor": "F. Scott Fitzgerald",
        "bookImageUrl": "http://localhost:8080/api/books/images/gatsby.jpg",
        "borrowDate": "2026-01-11T10:30:00",
        "returnDate": null,
        "active": true
      }
    ]
    ```

### 5.7. Get Loans by Book

-   **URL:** `/api/loans/book/{bookId}`
-   **Method:** `GET`
-   **Description:** Retrieves all loans for a specific book, optionally filtered to show only active loans.
-   **Path Parameters:**
    -   `bookId` (Long, required): The ID of the book.
-   **Query Parameters:**
    -   `active` (Boolean, optional): If `true`, returns only active loans for this book.
-   **Request Body:** None
-   **Response:**
    -   `200 OK`: A JSON array of loan objects for the specified book.
    ```json
    [
      {
        "id": 5,
        "userId": 1,
        "userEmail": "user@example.com",
        "bookId": 2,
        "bookTitle": "The Great Gatsby",
        "bookAuthor": "F. Scott Fitzgerald",
        "bookImageUrl": "http://localhost:8080/api/books/images/gatsby.jpg",
        "borrowDate": "2026-01-11T10:30:00",
        "returnDate": null,
        "active": true
      }
    ]
    ```

### 5.8. Loan System Business Rules

-   **Book Availability:** A book can be borrowed only if `availableCopies = numberOfCopies - borrowedCopies > 0`.
-   **No Duplicate Active Loans:** A user cannot borrow the same book twice simultaneously. They must return it first before borrowing it again.
-   **Active Loan:** A loan is considered "active" when `returnDate` is `null`.
-   **Copy Tracking:** When a book is borrowed, `borrowedCopies` is incremented by 1. When returned, it's decremented by 1.
-   **Automatic Updates:** The system automatically manages book availability counts when loans are created or returned.

## 6. Angular Frontend Integration - Loan Examples

### 6.1. Example: Borrow a Book

```typescript
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface BorrowRequest {
  userId: number;
  bookId: number;
}

interface Loan {
  id: number;
  userId: number;
  userEmail: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookImageUrl: string;
  borrowDate: string;
  returnDate: string | null;
  active: boolean;
}

// ... inside a service
constructor(private http: HttpClient) {}

borrowBook(userId: number, bookId: number): Observable<Loan> {
  const request: BorrowRequest = { userId, bookId };
  return this.http.post<Loan>(`${API_BASE_URL}/loans`, request);
}
```

### 6.2. Example: Return a Book

```typescript
returnBook(loanId: number): Observable<Loan> {
  return this.http.put<Loan>(`${API_BASE_URL}/loans/${loanId}/return`, {});
}
```

### 6.3. Example: Get User's Active Loans

```typescript
getUserActiveLoans(userId: number): Observable<Loan[]> {
  return this.http.get<Loan[]>(`${API_BASE_URL}/loans/user/${userId}?active=true`);
}
```

### 6.4. Example: Get All Loans for a User

```typescript
getUserLoans(userId: number): Observable<Loan[]> {
  return this.http.get<Loan[]>(`${API_BASE_URL}/loans/user/${userId}`);
}
```

### 6.5. Example: Check Book Availability Before Borrowing

```typescript
checkBookAvailability(bookId: number): Observable<Book> {
  return this.http.get<Book>(`${API_BASE_URL}/books/${bookId}`).pipe(
    map(book => {
      const available = book.numberOfCopies - book.borrowedCopies;
      return { ...book, availableCopies: available };
    })
  );
}
```

## 7. Postman Testing Guide - Loan Endpoints

### 7.1. Setup Postman Environment

Create a new environment in Postman with these variables:
- **base_url**: `http://localhost:8080/BackendLib-1.0-SNAPSHOT/api`
- **token**: (will be set after login)
- **userId**: (will be set after login)

### 7.2. Test Sequence

#### Step 1: Login to Get Token

**Request:**
```
POST {{base_url}}/users/login
Content-Type: application/json

Body (raw JSON):
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "code": "LOGIN_SUCCESS",
  "message": "Welcome back!",
  "token": "eyJhbGciOiJSUzI1NiIsImtpZCI6ImsxIn0...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "USER",
    "creationDate": "2026-01-10T12:00:00"
  }
}
```

**Tests Script (save token and userId):**
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("token", response.token);
    pm.environment.set("userId", response.user.id);
}
```

---

#### Step 2: Borrow a Book

**Request:**
```
POST {{base_url}}/loans
Authorization: Bearer {{token}}
Content-Type: application/json

Body (raw JSON):
{
  "userId": {{userId}},
  "bookId": 1
}
```

**Response (201 Created):**
```json
{
  "id": 5,
  "userId": 1,
  "userEmail": "user@example.com",
  "bookId": 1,
  "bookTitle": "The Great Gatsby",
  "bookAuthor": "F. Scott Fitzgerald",
  "bookImageUrl": "http://localhost:8080/BackendLib-1.0-SNAPSHOT/api/books/images/gatsby.jpg",
  "borrowDate": "2026-01-11T15:30:00",
  "returnDate": null,
  "active": true
}
```

**Tests Script (save loanId):**
```javascript
if (pm.response.code === 201) {
    const response = pm.response.json();
    pm.environment.set("loanId", response.id);
}
```

**Possible Errors:**
- `400` - Book unavailable or already borrowed by this user
- `404` - Book or user not found

---

#### Step 3: Get User's Active Loans

**Request:**
```
GET {{base_url}}/loans/user/{{userId}}?active=true
Authorization: Bearer {{token}}
```

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "userId": 1,
    "userEmail": "user@example.com",
    "bookId": 1,
    "bookTitle": "The Great Gatsby",
    "bookAuthor": "F. Scott Fitzgerald",
    "bookImageUrl": "http://localhost:8080/BackendLib-1.0-SNAPSHOT/api/books/images/gatsby.jpg",
    "borrowDate": "2026-01-11T15:30:00",
    "returnDate": null,
    "active": true
  }
]
```

---

#### Step 4: Get All User's Loans (including returned)

**Request:**
```
GET {{base_url}}/loans/user/{{userId}}
Authorization: Bearer {{token}}
```

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "userId": 1,
    "active": true,
    ...
  },
  {
    "id": 3,
    "userId": 1,
    "returnDate": "2026-01-10T10:00:00",
    "active": false,
    ...
  }
]
```

---

#### Step 5: Get Specific Loan Details

**Request:**
```
GET {{base_url}}/loans/{{loanId}}
Authorization: Bearer {{token}}
```

**Response (200 OK):**
```json
{
  "id": 5,
  "userId": 1,
  "userEmail": "user@example.com",
  "bookId": 1,
  "bookTitle": "The Great Gatsby",
  "bookAuthor": "F. Scott Fitzgerald",
  "bookImageUrl": "http://localhost:8080/BackendLib-1.0-SNAPSHOT/api/books/images/gatsby.jpg",
  "borrowDate": "2026-01-11T15:30:00",
  "returnDate": null,
  "active": true
}
```

---

#### Step 6: Get All Loans (Admin View)

**Request:**
```
GET {{base_url}}/loans
Authorization: Bearer {{token}}
```

**Optional Query Parameter:**
- `?active=true` - Get only active loans

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "userId": 1,
    "userEmail": "user@example.com",
    ...
  },
  {
    "id": 6,
    "userId": 2,
    "userEmail": "another@example.com",
    ...
  }
]
```

---

#### Step 7: Get Loans for a Specific Book

**Request:**
```
GET {{base_url}}/loans/book/1
Authorization: Bearer {{token}}
```

**Optional Query Parameter:**
- `?active=true` - Get only active loans for this book

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "userId": 1,
    "userEmail": "user@example.com",
    "bookId": 1,
    "bookTitle": "The Great Gatsby",
    ...
  }
]
```

---

#### Step 8: Return a Book

**Request:**
```
PUT {{base_url}}/loans/{{loanId}}/return
Authorization: Bearer {{token}}
Content-Type: application/json
```

**No Body Required**

**Response (200 OK):**
```json
{
  "id": 5,
  "userId": 1,
  "userEmail": "user@example.com",
  "bookId": 1,
  "bookTitle": "The Great Gatsby",
  "bookAuthor": "F. Scott Fitzgerald",
  "bookImageUrl": "http://localhost:8080/BackendLib-1.0-SNAPSHOT/api/books/images/gatsby.jpg",
  "borrowDate": "2026-01-11T15:30:00",
  "returnDate": "2026-01-11T16:45:00",
  "active": false
}
```

**Possible Errors:**
- `400` - Book already returned
- `404` - Loan not found

---

### 7.3. Quick Test Collection

Create a Postman collection with these requests in order:

1. **Login** → Saves token & userId
2. **Borrow Book** → Saves loanId
3. **Get My Active Loans** → Verify borrow worked
4. **Get Loan Details** → Check specific loan
5. **Return Book** → Complete the cycle
6. **Get My Active Loans** → Verify return worked (should be empty)

### 7.4. Error Testing

**Test unavailable book:**
```
POST {{base_url}}/loans
Body: { "userId": {{userId}}, "bookId": 999 }
Expected: 404 - Book not found
```

**Test duplicate borrow:**
```
POST {{base_url}}/loans twice with same bookId
Expected: 400 - User already has an active loan for this book
```

**Test return already returned book:**
```
PUT {{base_url}}/loans/{{loanId}}/return (twice)
Expected: 400 - Book already returned
```

---

This updated documentation should provide an accurate and comprehensive guide for your Angular frontend to communicate with the Java RESTful backend.