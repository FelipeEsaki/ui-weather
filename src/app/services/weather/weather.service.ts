import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { IWeatherService } from '../../interfaces/weather.service.interface';
import { WeatherResponseDto } from '../../dtos/weather.dto';

@Injectable({
  providedIn: 'root'
})
export class WeatherService implements IWeatherService {
  private baseUrl = 'http://localhost:5204/weather'
  private _weatherSubject = new BehaviorSubject<WeatherResponseDto>(new WeatherResponseDto());
  weather$ = this._weatherSubject.asObservable()

  constructor(
    private readonly _http: HttpClient
  ) { }

  getByCity(city: string): Observable<WeatherResponseDto> {
    return this._http.get<WeatherResponseDto>(`${this.baseUrl}/city`, {
      params: { city }
    })
    .pipe(tap((res) => this._weatherSubject.next(res)))
  }

  getByCoords(lat: number, lon: number): Observable<WeatherResponseDto> {
    return this._http.get<WeatherResponseDto>(`${this.baseUrl}/coords`, { 
        params: { lat, lon } 
      })
      .pipe(tap((res) => this._weatherSubject.next(res)));
  }
}
