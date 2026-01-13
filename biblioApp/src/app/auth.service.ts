import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { map, catchError } from 'rxjs/operators';

export interface User {
  id?: number;
  email: string;
  username?: string;
  password?: string;
  role?: 'ADMIN' | 'USER';
}

export interface AuthResponse {
  token: string;
  user?: User;
}

// Generic structured backend response: { code, message, data }
export interface BackendResponse<T> {
  code?: string;
  message?: string;
  data?: T;
}

export interface LoginData {
  token: string;
  user?: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_BASE_URL = '/api';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'currentUser';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isBrowser: boolean;

  constructor(
    private http: HttpClient, 
    private router: Router,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      const storedUser = this.getUserFromStorage();
      this.currentUserSubject.next(storedUser);
    }
  }

  /**
   * Vérifie si l'utilisateur est authentifié
   */
  isAuthenticated(): boolean {
    const hasToken = !!this.getToken();
    return hasToken;
  }

  /**
   * Récupère l'utilisateur actuel
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Vérifie si l'utilisateur est admin
   */
  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === 'ADMIN';
  }

  /**
   * Connexion
   */
  login(email: string, password: string): Observable<{ success: boolean; message?: string; code?: string }> {
    const endpoint = `${this.API_BASE_URL}/users/login`;

    return this.http.post<BackendResponse<LoginData> | AuthResponse>(endpoint, { email, password }).pipe(
      map((response: any) => {
        // Normalize both legacy and structured responses
        let token: string | undefined;
        let user: User | undefined;
        let message: string | undefined;
        let code: string | undefined;

        if (response && typeof response === 'object') {
          if (response.token) {
            // legacy shape
            token = response.token;
            user = response.user;
          } else if (response.data) {
            token = response.data?.token;
            user = response.data?.user;
            message = response.message;
            code = response.code;
          }
        }

        this.persistSession({ token: token as string, user });
        return { success: true, message, code };
      }),
      catchError(error => {
        const body = error?.error;
        const message = body?.message || error?.statusText || 'Login failed';
        const code = body?.code;
        this.clearSession();
        return of({ success: false, message, code });
      })
    );
  }

  /**
   * Inscription
   */
  register(email: string, password: string, role: 'ADMIN' | 'USER' = 'USER'): Observable<{ success: boolean; message?: string; code?: string }> {
    const endpoint = `${this.API_BASE_URL}/users/register`;

    return this.http.post<BackendResponse<LoginData> | AuthResponse>(endpoint, { email, password, role }).pipe(
      map((response: any) => {
        // On successful register, backend may return token+user or message
        let token: string | undefined;
        let user: User | undefined;
        let message: string | undefined;
        let code: string | undefined;

        if (response && typeof response === 'object') {
          if (response.token) {
            token = response.token;
            user = response.user;
          } else if (response.data) {
            token = response.data?.token;
            user = response.data?.user;
            message = response.message;
            code = response.code;
          } else if (response.message) {
            message = response.message;
            code = response.code;
          }
        }

        // Persist session only if token present; otherwise keep user state clear
        if (token) {
          this.persistSession({ token, user });
        }

        return { success: true, message, code };
      }),
      catchError(error => {
        const body = error?.error;
        const message = body?.message || error?.statusText || 'Registration failed';
        const code = body?.code;
        this.clearSession();
        return of({ success: false, message, code });
      })
    );
  }

  /**
   * Déconnexion
   */
  logout(): void {
    this.clearSession();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  /**
   * Fetch current user profile from backend using GET /users/{id}
   */
  fetchUserProfile(): Observable<User | null> {
    // First try to get user ID from stored user or JWT
    let userId: number | undefined;
    const currentUser = this.currentUserSubject.value;
    
    if (currentUser?.id) {
      userId = currentUser.id;
    } else {
      // Extract from JWT
      const token = this.getToken();
      if (!token) {
        return of(null);
      }
      
      const payload = this.decodeJwtPayload(token);
      if (payload) {
        userId = payload.userId || payload.id || payload.user_id || parseInt(payload.sub);
      }
    }

    if (!userId) {
      return of(null);
    }

    const endpoint = `${this.API_BASE_URL}/users/${userId}`;
    
    return this.http.get<User>(endpoint).pipe(
      map((user: User) => {
        // Update stored user with complete information
        if (user) {
          const updatedUser = { ...user };
          delete updatedUser.password;
          localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
          this.currentUserSubject.next(updatedUser);
        }
        return user;
      }),
      catchError(error => {
        return of(null);
      })
    );
  }

  /**
   * Récupère l'utilisateur depuis le localStorage
   */
  private getUserFromStorage(): User | null {
    if (this.isBrowser) {
      const userJson = localStorage.getItem(this.USER_KEY);
      return userJson ? JSON.parse(userJson) : null;
    }
    return null;
  }

  /**
   * Récupère le token actuel
   */
  getToken(): string | null {
    if (this.isBrowser) {
      const token = localStorage.getItem(this.TOKEN_KEY);
      return token;
    }
    return null;
  }

  /**
   * Sauvegarde le token et l'utilisateur côté navigateur
   */
  private persistSession(response: AuthResponse): void {
    if (!this.isBrowser) {
      return;
    }

    const token = response?.token;
    const hasToken = typeof token === 'string' && token.length > 0;

    // Persist or clear token depending on availability
    if (hasToken) {
      localStorage.setItem(this.TOKEN_KEY, token as string);
    } else {
      localStorage.removeItem(this.TOKEN_KEY);
    }

    let userToPersist: User | null = null;

    // Prefer explicit user from response when provided
    if (response?.user) {
      userToPersist = { ...response.user };
      delete userToPersist.password;
    } else if (hasToken) {
      // Fallback: derive user info from JWT payload only if token exists
      const payload = this.decodeJwtPayload(token);
      if (payload) {
        // Backend now includes userId claim in JWT
        const userId = payload.userId || payload.id || payload.user_id || parseInt(payload.sub);
        userToPersist = {
          id: userId,
          email: payload.email || payload.sub || '',
          username: payload.upn || payload.username || payload.preferred_username || payload.email,
          role: (payload.role || payload.groups?.[0] || 'USER')?.toUpperCase() as 'ADMIN' | 'USER'
        };
      }
    }

    if (userToPersist) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(userToPersist));
      this.currentUserSubject.next(userToPersist);
    } else {
      localStorage.removeItem(this.USER_KEY);
      this.currentUserSubject.next(null);
    }
  }

  /**
   * Supprime les informations d'authentification locales
   */
  private clearSession(): void {
    if (this.isBrowser) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
    this.currentUserSubject.next(null);
  }

  /**
   * Décode la partie payload du JWT pour extraire email/role
   */
  private decodeJwtPayload(token?: string): any | null {
    try {
      if (!token) {
        return null;
      }
      const parts = token.split('.');
      if (parts.length < 2) {
        return null;
      }
      const payloadPart = parts[1];
      const decoded = atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch (e) {
      return null;
    }
  }
}
