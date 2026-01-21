import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Observable, Subject, take, takeUntil, tap } from 'rxjs';
import { CapitalizePipe } from '../../../shared/pipes/capitalize.pipe';
import { DatePipe, DecimalPipe, NgTemplateOutlet, SlicePipe, NgClass, NgStyle } from '@angular/common';
import { FavoriteService } from '../../services/favorite/favorite.service';
import { AuthService } from '../../services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { WeatherResponseDto } from '../../dtos/weather.dto';
import { WeatherService } from '../../services/weather/weather.service';

@Component({
  selector: 'app-info-card',
  standalone: true,
  imports: [MatIconModule, CapitalizePipe, DecimalPipe, DatePipe, NgTemplateOutlet, SlicePipe, NgClass, NgStyle],
  templateUrl: './info-card.component.html',
  styleUrl: './info-card.component.scss'
})
export class InfoCardComponent implements OnInit, OnDestroy {
  weather: WeatherResponseDto | null = null;
  weatherToday: WeatherResponseDto | null = null;
  date: Date | undefined;
  is_favorite: boolean = false;
  is_logged: boolean = false;
  selectedDay: number | false = false;
  changeDay = new EventEmitter<number | false>(); 

  private readonly _destroy$ = new Subject<void>();

  constructor(
    private readonly _weatherService: WeatherService,
    private readonly _favoriteService: FavoriteService,
    private readonly _authService: AuthService,
    private readonly _toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.is_logged = this._authService.isLoggedIn()

    // verifica se está logado
    this._authService.isLoggedIn$
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (res) => {
          if (res) {
           this.is_logged = true
          } else {
            this.is_favorite = false
          }

        }
      })

    if (this.is_logged) {
      this.is_logged = true
    }

    this._weatherService.weather$
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (res: WeatherResponseDto) => {
          this.weather = structuredClone(res);
          this.weatherToday = structuredClone(res);
          this.date = new Date(res?.current?.dt * 1000);

          this.updateFavoriteState(res?.current?.name);

          this.changeDay.asObservable()
            .pipe(takeUntil(this._destroy$))
            .subscribe({
              next: (index) => {
                this.selectedDay = index;
                if (index === false) {
                  this.weather = structuredClone(this.weatherToday);
                  if (this.weather?.current?.dt) {
                    this.date = new Date(this.weather.current.dt * 1000);
                  }
                  this.updateFavoriteState(this.weather?.current?.name);
                  return;
                }

                if (this.weather) {
                  this.weather.current.main.temp = res.forecast[index].temp
                  this.weather.current.weather.icon = res.forecast[index].icon
                  this.date = new Date(res.forecast[index].dt * 1000)
                  this.weather.current.weather.description = res.forecast[index].weatherDescription
                  this.weather.current.main.temp_min = res.forecast[index].tempMin
                  this.weather.current.main.temp_max = res.forecast[index].tempMax
                  this.weather.current.main.humidity = res.forecast[index].humidity
                  
                  this.updateFavoriteState(this.weather?.current?.name);
                }
              }
            })
        }
      })

    
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  toggleFavorite(cityName: string): void {
    if (!this._authService.isLoggedIn()) {
      this._toastr.warning('Faça login para favoritar uma cidade');
      return;
    }

    const favorites: Array<{ id?: number; name: string }> =
      JSON.parse(localStorage.getItem('favorites') || '[]');

    const normalized = cityName.trim().toLowerCase();
    const existing = favorites.find(f => f.name.trim().toLowerCase() === normalized);

    if (existing) {
      const updated = favorites.filter(f => f.name.trim().toLowerCase() !== normalized);
      localStorage.setItem('favorites', JSON.stringify(updated));
      this.is_favorite = false;

      if (existing.id != null) {
        this._favoriteService.deleteFavorite(existing.id)
          .pipe(takeUntil(this._destroy$))
          .subscribe({
            next: () => {
              this._toastr.success('Removido dos favoritos');
            },
            error: () => {
              localStorage.setItem('favorites', JSON.stringify(favorites));
              this.is_favorite = true;
              this._toastr.error('Erro ao remover favorito');
            }
          });
      } else {
        this._toastr.info('Removido localmente (sem id para remover no servidor).');
      }

      return;
    }

    this.is_favorite = true;

    const optimistic = [...favorites, { name: cityName }];
    localStorage.setItem('favorites', JSON.stringify(optimistic));

    this._favoriteService.postFavorite(cityName)
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (created) => {
          const current: Array<{ id?: number; name: string }> =
            JSON.parse(localStorage.getItem('favorites') || '[]');

          const withId = current.map(f =>
            f.name.trim().toLowerCase() === normalized ? { ...f, id: created.id } : f
          );

          localStorage.setItem('favorites', JSON.stringify(withId));
          this._toastr.success('Adicionado aos favoritos');
        },
        error: () => {
          localStorage.setItem('favorites', JSON.stringify(favorites));
          this.is_favorite = false;
          this._toastr.error('Não foi possível favoritar');
        }
    });
  }

  removeFavorite(id: number): void {
    if (!this._authService.isLoggedIn()) {
      this._toastr.warning('Faça login');
      return;
    }

    const favorites: Array<{ id: number; name: string }> =
      JSON.parse(localStorage.getItem('favorites') || '[]');

    const updated = favorites.filter(f => f.id !== id);
    localStorage.setItem('favorites', JSON.stringify(updated));

    const oldFavorites = [...favorites];

    this._favoriteService.deleteFavorite(id)
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: () => {
          this._toastr.success('Removido dos favoritos');
        },
        error: () => {
          localStorage.setItem('favorites', JSON.stringify(oldFavorites));
          favorites.splice(0, favorites.length, ...oldFavorites);
          this._toastr.error('Erro ao remover favorito');
        }
      });
  }

  private updateFavoriteState(cityName?: string | null): void {
    if (!cityName) {
      this.is_favorite = false;
      return;
    }

    const favorites: Array<{ id?: number; name: string }> =
      JSON.parse(localStorage.getItem('favorites') || '[]');

    const normalized = cityName.trim().toLowerCase();

    this.is_favorite = favorites.some(
      f => f.name.trim().toLowerCase() === normalized
    );
  }

  private readonly weekDaysPt: Record<string, string> = {
    Sun: 'Dom',
    Mon: 'Seg',
    Tue: 'Ter',
    Wed: 'Qua',
    Thu: 'Qui',
    Fri: 'Sex',
    Sat: 'Sáb',
  };

  getWeekDayPt(dt: number): string {
    const enDay = new Date(dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });
    const short = enDay.replace('.', '');
    return this.weekDaysPt[short] ?? short;
  }

}
