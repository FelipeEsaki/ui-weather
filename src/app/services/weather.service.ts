import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private baseUrl = 'http://localhost:5204/weather'
  private _weatherSubject = new BehaviorSubject<any>(true);
  weather$ = this._weatherSubject.asObservable()

  constructor(
    private readonly _http: HttpClient
  ) { }

  getByCity(city: string): Observable<any> {
    return this._http.get<any>(`${this.baseUrl}/city`, {
      params: { city }
    })
    .pipe(tap((res) => this._weatherSubject.next(res)))
  }

  getByCoords(lat: number, lon: number): Observable<any> {
    return this._http.get<any>(`${this.baseUrl}/coords`, { 
        params: { lat, lon } 
      })
      .pipe(tap((res) => this._weatherSubject.next(res)));
  }
}
