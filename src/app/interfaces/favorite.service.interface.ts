import { Observable } from 'rxjs';
import { FavoriteCityDto } from '../dtos/favorite-city.dto';

export interface IFavoriteService {
  // recupera favoritos
  getFavorites(): Observable<FavoriteCityDto[]>;

  // salva favoritos
  postFavorite(name: string): Observable<FavoriteCityDto>;

  // deleta favoritos
  deleteFavorite(id: number): Observable<void>;
}
