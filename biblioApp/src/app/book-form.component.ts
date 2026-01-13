import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Book, SAMPLE_BOOK } from './book.model';
import { BookService } from './book.service';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30 p-4 md:p-8">
      <div class="max-w-6xl mx-auto">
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
            <span class="text-indigo-600 font-semibold">Add Book</span>
          </nav>
        </div>

        <!-- Header Section -->
        <div class="mb-8 animate-slide-up">
          <div>
            <h1 class="text-4xl md:text-5xl font-black text-gray-900 mb-3">
              Add New Book
            </h1>
            <p class="text-lg md:text-xl text-gray-600">Fill in the details to add a book to your library collection</p>
          </div>
        </div>

        <!-- Two Column Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Form Section (2 columns) -->
          <div class="lg:col-span-2">
        <!-- Form Card -->
        <div class="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in hover:shadow-3xl transition-shadow duration-300">
          <!-- Gradient Header -->
          <div class="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8">
            <h2 class="text-2xl font-bold text-white">
              Book Information
            </h2>
            <p class="text-indigo-100 mt-2">All fields marked with * are required</p>
          </div>

          <!-- Form Content -->
          <div class="p-8 md:p-12">
        <form (ngSubmit)="onSubmit()" #bookForm="ngForm">
          <div class="space-y-8">
            
            <!-- Title Section -->
            <div class="relative">
              <label class="block text-sm font-bold text-gray-700 mb-3">
                Book Title <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                [(ngModel)]="book.title"
                required
                class="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all text-lg"
                placeholder="e.g., The Great Gatsby"
              />
            </div>

            <!-- Book Cover Image Upload -->
            <div class="relative">
              <label class="block text-sm font-bold text-gray-700 mb-3">
                Book Cover Image
              </label>
              <div class="flex items-center gap-4">
                <label class="flex-1 cursor-pointer">
                  <div class="w-full px-6 py-4 border-2 border-dashed border-gray-300 rounded-2xl hover:border-indigo-500 transition-all flex items-center justify-center gap-3 bg-gray-50 hover:bg-indigo-50">
                    <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                    </svg>
                    <span class="text-gray-600 font-medium">{{ bookImageName || 'Click to upload or drag and drop' }}</span>
                  </div>
                  <input
                    type="file"
                    name="bookImage"
                    (change)="onImageSelected($event)"
                    accept="image/*"
                    class="hidden"
                  />
                </label>
                @if (bookImagePreview) {
                  <button
                    type="button"
                    (click)="removeImage()"
                    class="px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl border border-red-300 transition-all"
                  >
                    Remove
                  </button>
                }
              </div>
              @if (bookImagePreview) {
                <div class="mt-4">
                  <img [src]="bookImagePreview" alt="Book cover preview" class="w-32 h-48 object-cover rounded-xl shadow-lg" />
                </div>
              }
              <p class="mt-2 text-sm text-gray-500">Supported formats: JPG, PNG, GIF (Max 5MB)</p>
            </div>

            <!-- Author & ISBN Row -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="relative">
                <label class="block text-sm font-bold text-gray-700 mb-3">
                  Author <span class="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="author"
                  [(ngModel)]="book.author"
                  required
                  class="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 focus:outline-none transition-all"
                  placeholder="e.g., F. Scott Fitzgerald"
                />
              </div>

              <div class="relative">
                <label class="block text-sm font-bold text-gray-700 mb-3">
                  ISBN <span class="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="isbn"
                  [(ngModel)]="book.isbn"
                  #isbn="ngModel"
                  required
                  minlength="10"
                  maxlength="13"
                  class="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-pink-500 focus:ring-4 focus:ring-pink-100 focus:outline-none transition-all font-mono"
                  [class.border-red-500]="isbn.invalid && isbn.touched"
                  placeholder="e.g., 978-3-16-148410-0"
                />
                @if (isbn.invalid && isbn.touched) {
                  <p class="mt-2 text-sm text-red-600">
                    @if (isbn.errors?.['required']) {
                      ISBN is required
                    }
                    @if (isbn.errors?.['minlength'] || isbn.errors?.['maxlength']) {
                      ISBN must be between 10 and 13 characters
                    }
                  </p>
                }
              </div>
            </div>

            <!-- Category & Date Row -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="relative">
                <label class="block text-sm font-bold text-gray-700 mb-3">
                  Category <span class="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  [(ngModel)]="book.category"
                  required
                  class="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none transition-all appearance-none bg-white"
                  style="background-image: url('data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' fill=\\'none\\' viewBox=\\'0 0 24 24\\' stroke=\\'%236366f1\\'%3E%3Cpath stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\' stroke-width=\\'2\\' d=\\'M19 9l-7 7-7-7\\'/%3E%3C/svg%3E'); background-repeat: no-repeat; background-position: right 1rem center; background-size: 1.5em;"
                >
                  <option value="">Select a category</option>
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

              <div class="relative">
                <label class="block text-sm font-bold text-gray-700 mb-3">
                  Publication Date <span class="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="publicationDate"
                  [(ngModel)]="book.publicationDate"
                    required
                  class="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 focus:outline-none transition-all"
                />
              </div>
            </div>

            <!-- Number of Copies -->
            <div class="relative">
              <label class="block text-sm font-bold text-gray-700 mb-3">
                Number of Copies <span class="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="numberOfCopies"
                [(ngModel)]="book.numberOfCopies"
                required
                min="1"
                class="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:ring-4 focus:ring-green-100 focus:outline-none transition-all text-lg"
                placeholder="Enter quantity"
              />
              <p class="mt-2 text-sm text-gray-500">Specify how many copies of this book are available</p>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="mt-10">
            <button
              type="submit"
              [disabled]="!bookForm.form.valid"
              class="w-full group relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-5 rounded-2xl font-bold hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              <span class="relative z-10">
                Save Book
              </span>
              <div class="absolute inset-0 bg-gradient-to-r from-indigo-700 to-purple-700 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
            </button>
          </div>
        </form>
          </div>
        </div>
          </div>

          <!-- Preview & Info Section (1 column) -->
          <div class="lg:col-span-1 space-y-6">
            <!-- Tips Card -->
            <div class="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl shadow-xl border border-blue-100 p-6 animate-fade-in">
              <h3 class="text-lg font-bold text-blue-900 mb-3">
                Quick Tips
              </h3>
              <ul class="space-y-3 text-sm text-blue-800">
                <li class="flex items-start gap-2">
                  <span class="text-blue-600 mt-0.5">✓</span>
                  <span>Double-check ISBN format before submitting</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-blue-600 mt-0.5">✓</span>
                  <span>Use "Load Sample" to see an example</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-blue-600 mt-0.5">✓</span>
                  <span>All fields are required for submission</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

      <!-- Success Message -->
      @if (submitResponse) {
        <div class="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 rounded-3xl p-8 shadow-xl animate-fade-in">
          <div class="flex items-start gap-4">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
            </div>
            <div class="flex-1">
              <h3 class="text-2xl font-bold text-green-900 mb-2">Success!</h3>
              <p class="text-green-700">Your book has been successfully added to the library.</p>
            </div>
          </div>
        </div>
      }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    @keyframes fade-in {
      from {
        opacity: 0;
        transform: translateY(10px);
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

    @keyframes bounce-slow {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-10px);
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

    .animate-bounce-slow {
      animation: bounce-slow 2s ease-in-out infinite;
    }

    .shadow-3xl {
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    }

    .line-clamp-3 {
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    input:focus, select:focus {
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
      opacity: 1;
    }
  `]
})
export class BookFormComponent {
  book: Book = {
    title: '',
    author: '',
    isbn: '',
    category: '',
    publicationDate: '',
    numberOfCopies: 1,
    imagePath: ''
  };

  submitResponse: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  copied: boolean = false;
  bookImagePreview: string | null = null;
  bookImageName: string = '';
  bookImageFile: File | null = null;

  constructor(
    private bookService: BookService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.bookImageFile = file;
      this.bookImageName = file.name;
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.bookImagePreview = e.target.result;
        this.book.imagePath = e.target.result as string; // Save to book model
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.bookImagePreview = null;
    this.bookImageName = '';
    this.bookImageFile = null;
    this.book.imagePath = '';
  }

  loadSample() {
    this.book = { ...SAMPLE_BOOK };
  }

  resetForm() {
    this.book = {
      title: '',
      author: '',
      isbn: '',
      category: '',
      publicationDate: '',
      numberOfCopies: 1,
      imagePath: ''
    };
    this.submitResponse = '';
    this.removeImage();
  }

  getBookJson(): string {
    return JSON.stringify(this.book, null, 2);
  }

  onSubmit() {
    if (!this.book.title || !this.book.author || !this.book.isbn) {
      this.errorMessage = 'Please fill in all required fields';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.submitResponse = '';

    this.bookService.createBook(this.book, this.bookImageFile || undefined).subscribe({
      next: (createdBook) => {
        this.isLoading = false;
        this.submitResponse = 'Book created successfully!';
        
        // Reset form after success
        setTimeout(() => {
          this.resetForm();
          this.router.navigate(['/books']);
        }, 1500);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Error creating book: ' + (error.error?.message || error.message);
      }
    });
  }

  async copyToClipboard() {
    try {
      await navigator.clipboard.writeText(this.getBookJson());
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    } catch (err) {
    }
  }
}
