import { Component, EventEmitter, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AsyncPipe } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Observable, Subject, finalize, takeUntil, tap } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { GlobeComponent } from './components/globe/globe.component';
import { InfoCardComponent } from './components/info-card/info-card.component';
import { FavoritesModalComponent } from './components/favorites-modal/favorites-modal.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';

import { WeatherService } from './services/weather/weather.service';
import { LoadingService } from './services/loading/loading.service';
import { AuthService } from './services/auth/auth.service';
import { FavoriteService } from './services/favorite/favorite.service';
import { WeatherResponseDto } from './dtos/weather.dto';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    GlobeComponent,
    ReactiveFormsModule,
    MatIconModule,
    InfoCardComponent,
    FavoritesModalComponent,
    AuthModalComponent,
    AsyncPipe,
    MatProgressSpinnerModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  is_favorite_visible = false;
  is_auth_visible = false;
  favorites: any;

  weather: WeatherResponseDto | null = null;

  isLoggedIn: boolean = false;
  loading$ = true;

  public event$ = new EventEmitter<boolean>();
  private readonly _destroy$ = new Subject<void>();

  constructor(
    private readonly _fb: FormBuilder,
    private readonly _weatherService: WeatherService,
    private readonly _toastr: ToastrService,
    private readonly _loadingService: LoadingService,
    private readonly _authService: AuthService,
    private readonly _favoriteService: FavoriteService
  ) {}

  ngOnInit(): void {
    this.isLoggedIn = this._authService.isLoggedIn()

    this._authService.isLoggedIn$
      .pipe(takeUntil(this._destroy$)).subscribe({
        next: (res) => {
          if (res) { 
            this.getFavorites() 
            this.isLoggedIn = true
          } else {
            this.isLoggedIn = false
          }
        }
      })
        

    this.form = this._fb.group({
      cityName: ['', [Validators.required]],
    });

    this._loadingService.loading$
      .pipe(takeUntil(this._destroy$))
      .subscribe(res => this.loading$ = res);

    this.getWeatherByCity('São Paulo');

    navigator.geolocation.getCurrentPosition(
      (res) => this.getWeatherByCoords(res.coords.latitude, res.coords.longitude),
      () => {}
    );

    this.event$
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
        const cityName = this.form.get('cityName')?.value?.trim();
        if (!cityName) return;
        this.getWeatherByCity(cityName);
      });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  getFavorites(): any {
    this._favoriteService.getFavorites()
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (res) => {
          localStorage.setItem('favorites', JSON.stringify(res));
        }
      })
  }

  handleAuthClick(event: MouseEvent): void {
    event.stopPropagation();

    if (this._authService.isLoggedIn()) {
      this._authService.logout();
      this.is_auth_visible = false;
      return;
    }

    this.is_auth_visible = !this.is_auth_visible;
  }

  toggle(name: string): void {
    if (name === 'favorite') this.is_favorite_visible = !this.is_favorite_visible;
    else this.is_auth_visible = !this.is_auth_visible;
  }

  getWeatherByCity(city: string): void {
    this.form.get('cityName')?.setValue('');
    this._weatherService
      .getByCity(city)
      .pipe(
        takeUntil(this._destroy$),
        finalize(() => this._loadingService.loadingOff())
      )
      .subscribe({
        next: (res) => (this.weather = res),
        error: (err) => this._toastr.error(err?.error?.message ?? 'Erro ao buscar clima'),
      });
  }

  getWeatherByCoords(lat: number, lon: number): void {
    this._loadingService.loadingOn();

    this._weatherService
      .getByCoords(lat, lon)
      .pipe(
        takeUntil(this._destroy$),
        finalize(() => this._loadingService.loadingOff())
      )
      .subscribe({
        next: (res) => (this.weather = res),
        error: () => this._toastr.error('Erro ao buscar clima pela localização'),
      });
  }
}
