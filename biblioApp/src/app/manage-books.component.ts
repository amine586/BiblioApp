import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Book } from './book.model';
import { BookService } from './book.service';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-manage-books',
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
            <span class="text-indigo-600 font-semibold">Manage Books</span>
          </nav>
        </div>

        <!-- Header -->
        <div class="mb-8 animate-slide-up">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 class="text-4xl md:text-5xl font-black text-gray-900 mb-3">
                Manage Books
              </h1>
              <p class="text-lg md:text-xl text-gray-600">Edit or remove books from your library</p>
            </div>
            <div class="bg-white rounded-2xl px-6 py-4 shadow-lg border border-indigo-100">
              <div class="text-3xl font-black text-indigo-600">{{ books.length }}</div>
              <div class="text-xs text-gray-600 font-semibold">Total Books</div>
            </div>
          </div>
        </div>

        <!-- Search Bar -->
        <div class="mb-6 bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (input)="filterBooks()"
            placeholder="Search by title, author, or ISBN..."
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
          />
        </div>

        <!-- Books Table -->
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <tr>
                  <th class="px-6 py-4 text-left text-sm font-bold">Cover</th>
                  <th class="px-6 py-4 text-left text-sm font-bold">Title</th>
                  <th class="px-6 py-4 text-left text-sm font-bold">Author</th>
                  <th class="px-6 py-4 text-left text-sm font-bold">ISBN</th>
                  <th class="px-6 py-4 text-left text-sm font-bold">Category</th>
                  <th class="px-6 py-4 text-left text-sm font-bold">Copies</th>
                  <th class="px-6 py-4 text-center text-sm font-bold">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @if (isLoading) {
                  <tr>
                    <td colspan="7" class="px-6 py-12 text-center">
                      <div class="flex justify-center items-center">
                        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                      </div>
                      <p class="text-gray-600 mt-4">Loading books...</p>
                    </td>
                  </tr>
                } @else if (errorMessage) {
                  <tr>
                    <td colspan="7" class="px-6 py-12 text-center">
                      <div class="text-red-500 text-lg">{{ errorMessage }}</div>
                      <button 
                        (click)="loadBooks()"
                        class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                } @else if (filteredBooks.length > 0) {
                  @for (book of filteredBooks; track book.id; let i = $index) {
                    <tr class="hover:bg-indigo-50/50 transition-colors" [class.bg-gray-50]="i % 2 === 0">
                      <td class="px-6 py-4">
                        <img 
                          [src]="getImageUrl(book.imageUrl || book.imagePath)" 
                          [alt]="book.title"
                          class="w-12 h-16 object-cover rounded-lg shadow"
                        />
                      </td>
                      <td class="px-6 py-4">
                        <div class="font-semibold text-gray-900 max-w-xs truncate">{{ book.title }}</div>
                      </td>
                      <td class="px-6 py-4">
                        <div class="text-gray-600">{{ book.author }}</div>
                      </td>
                      <td class="px-6 py-4">
                        <div class="font-mono text-xs text-gray-600">{{ book.isbn }}</div>
                      </td>
                      <td class="px-6 py-4">
                        <span class="inline-block bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
                          {{ book.category }}
                        </span>
                      </td>
                      <td class="px-6 py-4">
                        <div class="text-gray-900 font-semibold">{{ book.numberOfCopies }}</div>
                      </td>
                      <td class="px-6 py-4">
                        <div class="flex items-center justify-center gap-2">
                          <button
                            (click)="editBook(book)"
                            class="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                            title="Edit book"
                          >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                          </button>
                          <button
                            (click)="deleteBook(book)"
                            class="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Delete book"
                          >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                } @else {
                  <tr>
                    <td colspan="7" class="px-6 py-12 text-center">
                      <div class="text-gray-400 text-lg">No books found</div>
                      <p class="text-gray-500 text-sm mt-2">Try adjusting your search criteria</p>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Edit Modal -->
        @if (editingBook) {
          <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div class="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 sticky top-0">
                <h2 class="text-2xl font-bold text-white">Edit Book</h2>
              </div>
              
              <div class="p-6">
                <form (ngSubmit)="saveEdit()">
                  <div class="space-y-4">
                    <div>
                      <label class="block text-sm font-bold text-gray-700 mb-2">Title</label>
                      <input
                        type="text"
                        [(ngModel)]="editingBook.title"
                        name="title"
                        required
                        class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                      />
                    </div>
                    
                    <div>
                      <label class="block text-sm font-bold text-gray-700 mb-2">Author</label>
                      <input
                        type="text"
                        [(ngModel)]="editingBook.author"
                        name="author"
                        required
                        class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                      />
                    </div>
                    
                    <div>
                      <label class="block text-sm font-bold text-gray-700 mb-2">ISBN</label>
                      <input
                        type="text"
                        [(ngModel)]="editingBook.isbn"
                        name="isbn"
                        required
                        class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all font-mono"
                      />
                    </div>
                    
                    <div>
                      <label class="block text-sm font-bold text-gray-700 mb-2">Category</label>
                      <select
                        [(ngModel)]="editingBook.category"
                        name="category"
                        required
                        class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                      >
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
                    
                    <div>
                      <label class="block text-sm font-bold text-gray-700 mb-2">Publication Date</label>
                      <input
                        type="date"
                        [(ngModel)]="editingBook.publicationDate"
                        name="publicationDate"
                        required
                        class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                      />
                    </div>
                    
                    <div>
                      <label class="block text-sm font-bold text-gray-700 mb-2">Number of Copies</label>
                      <input
                        type="number"
                        [(ngModel)]="editingBook.numberOfCopies"
                        name="numberOfCopies"
                        min="1"
                        required
                        class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                  
                  <div class="flex gap-3 mt-6">
                    <button
                      type="submit"
                      class="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      (click)="cancelEdit()"
                      class="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        }

        <!-- Delete Confirmation Modal -->
        @if (deletingBook) {
          <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div class="bg-white rounded-3xl shadow-2xl max-w-md w-full">
              <div class="p-6">
                <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                  </svg>
                </div>
                <h3 class="text-2xl font-bold text-gray-900 text-center mb-2">Delete Book?</h3>
                <p class="text-gray-600 text-center mb-6">
                  Are you sure you want to delete "<strong>{{ deletingBook.title }}</strong>"? This action cannot be undone.
                </p>
                
                <div class="flex gap-3">
                  <button
                    (click)="confirmDelete()"
                    class="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                  <button
                    (click)="cancelDelete()"
                    class="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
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
  `]
})
export class ManageBooksComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  searchTerm: string = '';
  editingBook: Book | null = null;
  originalBook: Book | null = null;  // Store original for change tracking
  deletingBook: Book | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';
  editImageFile: File | null = null;

  constructor(
    private bookService: BookService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    
    this.bookService.getAllBooks().subscribe({
      next: (books) => {
        this.books = books;
        this.filteredBooks = [...books];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = 'Error loading books: ' + (error.error?.message || error.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatDate(date: string | number[]): string {
    if (Array.isArray(date)) {
      return `${date[0]}-${String(date[1]).padStart(2, '0')}-${String(date[2]).padStart(2, '0')}`;
    }
    return date;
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
      const search = this.searchTerm.toLowerCase();
      return book.title.toLowerCase().includes(search) ||
             book.author.toLowerCase().includes(search) ||
             book.isbn.includes(search);
    });
  }

  editBook(book: Book) {
    this.originalBook = { ...book };  // Store copy of original
    this.editingBook = { ...book };
    this.editImageFile = null;
  }

  onEditImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.editImageFile = file;
    }
  }

  saveEdit() {
    if (this.editingBook && this.editingBook.id) {
      this.isLoading = true;
      this.errorMessage = '';
      
      this.bookService.updateBook(this.editingBook, this.editImageFile || undefined, this.originalBook || undefined).subscribe({
        next: (updatedBook) => {
          const index = this.books.findIndex(b => b.id === updatedBook.id);
          if (index !== -1) {
            this.books[index] = updatedBook;
          }
          this.filterBooks();
          
          this.editingBook = null;
          this.originalBook = null;
          this.editImageFile = null;
          this.isLoading = false;

          this.cdr.detectChanges();
        },
        error: (error) => {
          let errorMsg = 'Error updating book';
          if (error.error?.message) {
            errorMsg += ': ' + error.error.message;
          } else if (error.error?.error) {
            errorMsg += ': ' + error.error.error;
          } else if (typeof error.error === 'string') {
            errorMsg += ': ' + error.error;
          } else if (error.message) {
            errorMsg += ': ' + error.message;
          }
          
          this.errorMessage = errorMsg;
          this.isLoading = false;
        }
      });
    }
  }

  cancelEdit() {
    this.editingBook = null;
    this.editImageFile = null;
  }

  deleteBook(book: Book) {
    this.deletingBook = book;
  }

  confirmDelete() {
    if (this.deletingBook && this.deletingBook.id) {
      this.isLoading = true;
      
      this.bookService.deleteBook(this.deletingBook.id).subscribe({
        next: () => {
          this.books = this.books.filter(b => b.id !== this.deletingBook!.id);
          this.filterBooks();
          this.deletingBook = null;
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = 'Error deleting book: ' + (error.error?.message || error.message);
          this.isLoading = false;
        }
      });
    }
  }

  cancelDelete() {
    this.deletingBook = null;
  }
}
