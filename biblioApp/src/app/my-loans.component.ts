import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Loan } from './loan.model';
import { LoanService } from './loan.service';
import { AuthService } from './auth.service';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-my-loans',
  standalone: true,
  imports: [CommonModule, RouterModule],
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
            <span class="text-indigo-600 font-semibold">My Loans</span>
          </nav>
        </div>

        <!-- Header -->
        <div class="mb-8 animate-slide-up">
          <h1 class="text-4xl md:text-5xl font-black text-gray-900 mb-3">My Borrowed Books</h1>
          <p class="text-lg md:text-xl text-gray-600">View and manage your book loans</p>
        </div>

        <!-- Tabs -->
        <div class="mb-6 flex gap-4 border-b border-gray-200">
          <button
            (click)="activeTab = 'active'"
            [class.text-indigo-600]="activeTab === 'active'"
            [class.border-indigo-600]="activeTab === 'active'"
            [class.text-gray-500]="activeTab !== 'active'"
            class="pb-3 px-4 font-semibold border-b-2 transition-colors"
          >
            Active Loans ({{ activeLoans.length }})
          </button>
          <button
            (click)="activeTab = 'history'"
            [class.text-indigo-600]="activeTab === 'history'"
            [class.border-indigo-600]="activeTab === 'history'"
            [class.text-gray-500]="activeTab !== 'history'"
            class="pb-3 px-4 font-semibold border-b-2 transition-colors"
          >
            History ({{ loanHistory.length }})
          </button>
        </div>

        <!-- Loading State -->
        @if (isLoading) {
          <div class="flex justify-center items-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        }

        <!-- Error State -->
        @if (errorMessage) {
          <div class="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p class="text-red-600">{{ errorMessage }}</p>
          </div>
        }

        <!-- Active Loans Tab -->
        @if (activeTab === 'active' && !isLoading) {
          @if (activeLoans.length === 0) {
            <div class="bg-white rounded-2xl shadow-lg p-12 text-center">
              <svg class="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
              </svg>
              <h3 class="text-2xl font-bold text-gray-900 mb-2">No Active Loans</h3>
              <p class="text-gray-600 mb-6">You haven't borrowed any books yet.</p>
              <a routerLink="/books" class="inline-block px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
                Browse Books
              </a>
            </div>
          } @else {
            <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              @for (loan of activeLoans; track loan.id) {
                <div class="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <div class="p-6">
                    <div class="flex gap-4">
                      <img 
                        [src]="getImageUrl(loan.bookImageUrl)"
                        [alt]="loan.bookTitle"
                        class="w-20 h-28 object-cover rounded-lg shadow-md"
                      />
                      <div class="flex-1">
                        <h3 class="text-lg font-bold text-gray-900 mb-1">{{ loan.bookTitle }}</h3>
                        <p class="text-sm text-gray-600 mb-3">{{ loan.bookAuthor }}</p>
                        
                        <div class="space-y-1 text-xs text-gray-500">
                          <p>
                            <span class="font-semibold">Borrowed:</span> 
                            {{ formatDate(loan.borrowDate) }}
                          </p>
                          <p>
                            <span class="font-semibold">Days:</span> 
                            {{ getDaysSinceBorrow(loan.borrowDate) }} days ago
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      (click)="returnBook(loan)"
                      [disabled]="isLoading"
                      class="w-full mt-4 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Return Book
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        }

        <!-- History Tab -->
        @if (activeTab === 'history' && !isLoading) {
          @if (loanHistory.length === 0) {
            <div class="bg-white rounded-2xl shadow-lg p-12 text-center">
              <p class="text-gray-600">No loan history yet.</p>
            </div>
          } @else {
            <div class="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full">
                  <thead class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                    <tr>
                      <th class="px-6 py-4 text-left text-sm font-bold">Book</th>
                      <th class="px-6 py-4 text-left text-sm font-bold">Borrowed</th>
                      <th class="px-6 py-4 text-left text-sm font-bold">Returned</th>
                      <th class="px-6 py-4 text-left text-sm font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    @for (loan of loanHistory; track loan.id) {
                      <tr class="hover:bg-indigo-50/50 transition-colors">
                        <td class="px-6 py-4">
                          <div class="flex items-center gap-3">
                            <img 
                              [src]="getImageUrl(loan.bookImageUrl)"
                              [alt]="loan.bookTitle"
                              class="w-12 h-16 object-cover rounded shadow-sm"
                            />
                            <div>
                              <p class="font-semibold text-gray-900">{{ loan.bookTitle }}</p>
                              <p class="text-sm text-gray-600">{{ loan.bookAuthor }}</p>
                            </div>
                          </div>
                        </td>
                        <td class="px-6 py-4 text-sm text-gray-600">
                          {{ formatDate(loan.borrowDate) }}
                        </td>
                        <td class="px-6 py-4 text-sm text-gray-600">
                          {{ formatDate(loan.returnDate) }}
                        </td>
                        <td class="px-6 py-4">
                          <span 
                            [class.bg-green-100]="!loan.active"
                            [class.text-green-800]="!loan.active"
                            [class.bg-yellow-100]="loan.active"
                            [class.text-yellow-800]="loan.active"
                            class="px-3 py-1 rounded-full text-xs font-semibold"
                          >
                            {{ loan.active ? 'BORROWED' : 'RETURNED' }}
                          </span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    @keyframes slide-down {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes slide-up {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-slide-down {
      animation: slide-down 0.3s ease-out;
    }

    .animate-slide-up {
      animation: slide-up 0.3s ease-out;
    }
  `]
})
export class MyLoansComponent implements OnInit {
  activeLoans: Loan[] = [];
  loanHistory: Loan[] = [];
  activeTab: 'active' | 'history' = 'active';
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private loanService: LoanService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadLoans();
  }

  loadLoans() {
    const user = this.authService.getCurrentUser();

    if (!user) {
      this.errorMessage = 'User not authenticated';
      return;
    }

    // If user ID is missing, fetch user profile first
    if (!user.id) {
      this.isLoading = true;
      this.authService.fetchUserProfile().subscribe({
        next: (updatedUser) => {
          if (updatedUser?.id) {
            this.loadLoans();
          } else {
            this.errorMessage = 'Unable to verify user identity. Please login again.';
            this.isLoading = false;
          }
        },
        error: () => {
          this.errorMessage = 'Unable to verify user identity. Please login again.';
          this.isLoading = false;
        }
      });
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    forkJoin({
      active: this.loanService.getUserLoans(user.id, true).pipe(
        catchError((error) => {
          this.errorMessage = 'Error loading active loans: ' + (error.error?.message || error.message || 'Unknown error');
          return of([] as Loan[]);
        })
      ),
      history: this.loanService.getUserLoans(user.id, false).pipe(
        catchError((error) => {
          this.errorMessage = 'Error loading loan history: ' + (error.error?.message || error.message || 'Unknown error');
          return of([] as Loan[]);
        })
      )
    }).pipe(
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe(({ active, history }) => {
      this.isLoading = false; // extra guard to stop spinner
      this.errorMessage = '';
      this.activeLoans = [...active];
      this.loanHistory = [...history];
      this.cdr.detectChanges();
    });
  }

  returnBook(loan: Loan) {
    if (!loan.id) {
      return;
    }
    this.isLoading = true;

    this.loanService.returnBook(loan.id).subscribe({
      next: (returnedLoan: Loan) => {
        // Reload loans to update the lists
        this.loadLoans();
      },
      error: (error: any) => {
        this.errorMessage = 'Error returning book: ' + (error.error?.message || error.message);
        this.isLoading = false;
      }
    });
  }

  formatDate(date: string | number[] | null | undefined): string {
    return this.loanService.formatDate(date);
  }

  getDaysSinceBorrow(borrowDate: string | number[]): number {
    return this.loanService.getDaysSinceBorrow(borrowDate);
  }

  getImageUrl(imagePath: string | undefined): string {
    if (!imagePath || imagePath === 'null' || imagePath.trim() === '') {
      return 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=450&fit=crop';
    }
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // If it's already a backend API path, return it as-is
    if (imagePath.startsWith('/api/')) {
      return imagePath;
    }
    
    const cleanPath = imagePath.replace(/^(chemin\/vers\/|\/)/i, '');
    return `/api/books/images/${cleanPath}`;
  }
}
