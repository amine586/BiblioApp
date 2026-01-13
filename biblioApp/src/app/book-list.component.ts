import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Book } from './book.model';
import { BookService } from './book.service';
import { AuthService } from './auth.service';
import { LoanService } from './loan.service';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 p-4 md:p-8">
      <div class="max-w-7xl mx-auto">
        <!-- Breadcrumb -->
        <div class="mb-6 animate-slide-down">
          <nav class="flex items-center space-x-2 text-sm">
            <a routerLink="/" class="text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
              </svg>
              Home
            </a>
            <span class="text-gray-400">/</span>
            <span class="text-indigo-600 font-semibold">All Books</span>
          </nav>
        </div>

        <!-- Header -->
        <div class="mb-8 animate-slide-up">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 class="text-4xl md:text-5xl font-black text-gray-900 mb-3">
                Library Collection
              </h1>
              <p class="text-lg md:text-xl text-gray-600">Browse all books in your library</p>
            </div>
            <div class="bg-white rounded-2xl px-6 py-4 shadow-lg border border-indigo-100">
              <div class="text-3xl font-black text-indigo-600">{{ books.length }}</div>
              <div class="text-xs text-gray-600 font-semibold">Total Books</div>
            </div>
          </div>
        </div>

        <!-- Search and Filter -->
        <div class="mb-8 bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div class="flex flex-col md:flex-row gap-4">
            <div class="flex-1">
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (input)="filterBooks()"
                placeholder="Search by title, author, or ISBN..."
                class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
              />
            </div>
            <select
              [(ngModel)]="selectedCategory"
              (change)="filterBooks()"
              class="px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
            >
              <option value="">All Categories</option>
              <option value="Fiction">Fiction</option>
              <option value="Non-Fiction">Non-Fiction</option>
              <option value="Science">Science</option>
              <option value="Technology">Technology</option>
              <option value="Programming">Programming</option>
              <option value="Testing">Testing</option>
              <option value="Database">Database</option>
              <option value="Web Development">Web Development</option>
              <option value="Software Engineering">Software Engineering</option>
              <option value="History">History</option>
              <option value="Biography">Biography</option>
              <option value="Mystery">Mystery</option>
            </select>
          </div>
        </div>

        <!-- Loading State -->
        @if (loading) {
          <div class="flex justify-center items-center py-20">
            <div class="text-center">
              <div class="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto"></div>
              <p class="text-gray-600 mt-4 text-lg">Loading books...</p>
            </div>
          </div>
        }

        <!-- Error State -->
        @if (errorMessage && !loading) {
          <div class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <div class="text-red-600 text-lg font-semibold">{{ errorMessage }}</div>
            <button 
              (click)="loadBooks()"
              class="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Retry
            </button>
          </div>
        }

        <!-- Books Grid -->
        @if (filteredBooks.length > 0 && !loading) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
            @for (book of filteredBooks; track book.isbn) {
              <div class="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <!-- Book Cover -->
                <div class="aspect-[2/3] bg-gray-100 relative overflow-hidden">
                  <img 
                    [src]="getImageUrl(book.imageUrl || book.imagePath)" 
                    [alt]="book.title"
                    class="w-full h-full object-cover"
                    (error)="onImageError($event, book)"
                  />
                  <!-- Category Badge -->
                  <div class="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-indigo-600">
                    {{ book.category }}
                  </div>
                </div>

                <!-- Book Details -->
                <div class="p-5">
                  <h3 class="font-bold text-gray-900 text-lg mb-2 line-clamp-2">{{ book.title }}</h3>
                  <p class="text-gray-600 text-sm mb-3">by {{ book.author }}</p>
                  
                  <div class="space-y-2 text-sm text-gray-600 mb-4">
                    <div class="flex justify-between">
                      <span>ISBN:</span>
                      <span class="font-mono text-xs">{{ book.isbn }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span>Published:</span>
                      <span>{{ formatDate(book.publicationDate) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span>Total Copies:</span>
                      <span class="font-semibold">{{ book.numberOfCopies }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span>Available:</span>
                      <span 
                        [class.text-green-600]="getAvailableCopies(book) > 0"
                        [class.text-red-600]="getAvailableCopies(book) === 0"
                        class="font-bold"
                      >
                        {{ getAvailableCopies(book) }} copies
                      </span>
                    </div>
                  </div>

                  <!-- Borrow/Return Buttons -->
                  <div class="flex gap-2">
                    <button
                      *ngIf="isBookAvailable(book)"
                      (click)="borrowBook(book)"
                      [disabled]="loading"
                      class="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Borrow
                    </button>
                    <button
                      *ngIf="!isBookAvailable(book)"
                      disabled
                      class="flex-1 px-4 py-2 bg-gray-200 text-gray-500 rounded-lg font-semibold cursor-not-allowed"
                    >
                      Not Available
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else if (!loading && !errorMessage) {
          <div class="text-center py-20">
            <div class="text-6xl mb-4">📚</div>
            <h3 class="text-2xl font-bold text-gray-900 mb-2">No books found</h3>
            <p class="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    @keyframes fade-in {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slide-down {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slide-up {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-fade-in {
      animation: fade-in 0.6s ease-out;
    }

    .animate-slide-down {
      animation: slide-down 0.5s ease-out;
    }

    .animate-slide-up {
      animation: slide-up 0.6s ease-out;
    }

    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .line-clamp-4 {
      display: -webkit-box;
      -webkit-line-clamp: 4;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class BookListComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  searchTerm: string = '';
  selectedCategory: string = '';
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private bookService: BookService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private loanService: LoanService
  ) {}

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    
    this.bookService.getAllBooks().subscribe({
      next: (books) => {
        this.books = books;
        this.filteredBooks = [...books];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = 'Failed to load books: ' + (error.message || 'Unknown error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatDate(date: string | number[]): string {
    if (Array.isArray(date)) {
      // Backend sends [year, month, day]
      return date[0].toString();
    }
    return new Date(date).getFullYear().toString();
  }

  getImageUrl(imagePath: string | undefined): string {
    if (!imagePath || imagePath === 'null' || imagePath.trim() === '') {
      return 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=450&fit=crop';
    }
    
    // If it's already a full URL, return it directly
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // If it's already a backend API path, return it as-is
    if (imagePath.startsWith('/api/')) {
      return imagePath;
    }
    
    // Otherwise, construct the full path
    const cleanPath = imagePath.replace(/^(chemin\/vers\/|\/)/i, '');
    return `/api/books/images/${cleanPath}`;
  }

  filterBooks() {
    this.filteredBooks = this.books.filter(book => {
      const matchesSearch = !this.searchTerm || 
        book.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        book.isbn.includes(this.searchTerm);
      
      const matchesCategory = !this.selectedCategory || book.category === this.selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }

  onImageError(event: any, book: Book) {
    // Set to default image on error
    event.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=450&fit=crop';
  }

  borrowBook(book: Book) {
    if (!book.id) {
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.errorMessage = 'You must be logged in to borrow books';
      return;
    }

    // If user ID is missing, fetch user profile first
    if (!user.id) {
      this.authService.fetchUserProfile().subscribe({
        next: (updatedUser) => {
          if (updatedUser && updatedUser.id) {
            this.borrowBook(book); // Retry with updated user
          } else {
            this.errorMessage = 'Unable to verify user identity. Please login again.';
          }
        },
        error: (error) => {
          this.errorMessage = 'Unable to verify user identity. Please login again.';
        }
      });
      return;
    }

    if (!this.isBookAvailable(book)) {
      this.errorMessage = 'No copies available for this book';
      return;
    }
    this.loading = true;
    this.errorMessage = '';

    this.loanService.borrowBook(book.id, user.id).subscribe({
      next: (loan) => {
        // Reload books to get updated borrowedCopies
        this.loadBooks();
      },
      error: (error) => {
        let errorMsg = 'Error borrowing book';
        if (error.status === 400) {
          errorMsg = error.error?.message || 'You may have already borrowed this book or no copies available';
        } else {
          errorMsg += ': ' + (error.error?.message || error.message);
        }
        this.errorMessage = errorMsg;
        this.loading = false;
      }
    });
  }

  returnBook(book: Book) {
    // This method is not used in the current UI
    // User should return from My Loans page where they have the loanId
  }

  isBookAvailable(book: Book): boolean {
    const available = (book.numberOfCopies || 0) - (book.borrowedCopies || 0);
    return available > 0;
  }

  getAvailableCopies(book: Book): number {
    return (book.numberOfCopies || 0) - (book.borrowedCopies || 0);
  }
}
