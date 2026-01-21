import { Observable } from 'rxjs';

export interface AuthResponseDto {
  accessToken: string;
}

export interface IAuthService {
  isLoggedIn$: Observable<boolean>;

  isLoggedIn(): boolean;
  getToken(): string | null;

  login(email: string, password: string): Observable<AuthResponseDto>;
  register(email: string, password: string): Observable<AuthResponseDto>;

  logout(): void;
}
