import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { FavoriteCityDto, FavoriteCreateRequestDto } from '../../dtos/favorite-city.dto';
import { IFavoriteService } from '../../interfaces/favorite.service.interface';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService implements IFavoriteService {
  private readonly baseUrl = 'http://localhost:5204/favorites';

    constructor(
    private readonly _http: HttpClient,
    private readonly _authService: AuthService
  ) {}

  getFavorites(): Observable<any> {
    const token = this._authService.getToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this._http.get<any>(`${this.baseUrl}`, { headers });
  }

  postFavorite(name: string): Observable<FavoriteCityDto> {
    const token = this._authService.getToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    const body: FavoriteCreateRequestDto = { name };

    return this._http.post<FavoriteCityDto>(`${this.baseUrl}`, body, { headers });
  }

  deleteFavorite(id: number): Observable<void> {
    const token = this._authService.getToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this._http.delete<void>(`${this.baseUrl}/${id}`, { headers });
  }
}
