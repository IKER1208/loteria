import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

interface AuthResponse {
  message: string;
  user: { id: number; email: string };
  token?: { type: string; value: string };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3333';
  private token: string | null = null;

  constructor(private http: HttpClient) { }

  // No hay endpoint de refresh en el backend. Este método queda como no soportado.
  refreshToken(): Observable<never> {
    return throwError(() => new Error('Refresh token no soportado'));
  }

  register(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/register`, { email, password })
      .pipe(
        tap((response) => {
          if (response?.token?.value) {
            this.setToken(response.token.value);
          }
        })
      );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((response) => {
          if (response?.token?.value) {
            this.setToken(response.token.value);
          }
        })
      );
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/auth/logout`, {}).pipe(
      tap(() => {
        this.token = null;
        localStorage.removeItem('token');
      })
    );
  }

  getUser(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.apiUrl}/auth/me`);
  }

  getUserById(userId: number): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.apiUrl}/auth/user/${userId}`);
  }

  setToken(token: string): void {
    try {
      this.token = token;
      localStorage.setItem('token', token);
    } catch (e) {
      console.error('No se pudo guardar el token en localStorage:', e);
    }
  }

  getToken(): string | null {
    if (!this.token) {
      try {
        this.token = localStorage.getItem('token');
      } catch (e) {
        console.error('No se pudo leer el token de localStorage:', e);
        this.token = null;
      }
    }
    return this.token;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    console.log('Checking authentication, token:', token ? token.substring(0, 10) + '...' : null);
    return !!token;
  }
}
