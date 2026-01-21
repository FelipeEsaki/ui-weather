import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { IAuthService } from '../../interfaces/auth.service.interface';

@Injectable({ providedIn: 'root' })
export class AuthService implements IAuthService {
  private readonly baseUrl = 'http://localhost:5204/auth';
  private readonly TOKEN_KEY = 'token';

  private _loggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this._loggedInSubject.asObservable();

  constructor(
    private http: HttpClient,
  ) {}

  private hasToken(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return this.hasToken();
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    this._loggedInSubject.next(true);
  }

  logout(): void {
    localStorage.clear()
    this._loggedInSubject.next(false);
  }

  login(email: string, password: string): Observable<{ accessToken: string }> {
    return this.http
      .post<{ accessToken: string }>(`${this.baseUrl}/login`, { email, password })
      .pipe(tap((res) => {
        this.setToken(res.accessToken);
        location.reload();
      }));
  }

  register(email: string, password: string): Observable<{ accessToken: string }> {
    return this.http
      .post<{ accessToken: string }>(`${this.baseUrl}/register`, { email, password })
      .pipe(tap((res) => this.setToken(res.accessToken)));
  }
}
