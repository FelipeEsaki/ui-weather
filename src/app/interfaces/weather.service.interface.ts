import { Observable } from 'rxjs';
import { WeatherResponseDto } from '../dtos/weather.dto';

export interface IWeatherService {
  weather$: Observable<WeatherResponseDto>;

  // busca clima por nome da cidade
  getByCity(city: string): Observable<WeatherResponseDto>;

  // busca clima por coordenadas
  getByCoords(lat: number, lon: number): Observable<WeatherResponseDto>;
}
