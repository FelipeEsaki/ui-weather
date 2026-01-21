import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AuthModalComponent } from '../auth-modal/auth-modal.component';
import { CommonModule } from '@angular/common';
import { FavoriteCityDto } from '../../dtos/favorite-city.dto';

@Component({
  selector: 'app-favorites-modal',
  imports: [FavoritesModalComponent, MatIconModule, AuthModalComponent, CommonModule],
  templateUrl: './favorites-modal.component.html',
  styleUrl: './favorites-modal.component.scss'
})
export class FavoritesModalComponent implements OnInit {
  favorites: FavoriteCityDto[] = [];

  @Output() spencialCity = new EventEmitter<string>();
  @Output() cityName = new EventEmitter<string>();

  private readonly FAVORITES_KEY = 'favorites';
  private readonly SPECIAL_ID_KEY = 'special_favorite_id';

  ngOnInit(): void {
    this.favorites = this.readFavorites();
  }

  getFavoriteCityWeather(cityName: string) {
    this.cityName.emit(cityName);
  }

  setSpecialFavorite(favorite: FavoriteCityDto): void {
    const current = this.getSpecialId();

    if (current === favorite.id) {
      this.spencialCity.emit('');
      localStorage.removeItem(this.SPECIAL_ID_KEY);
      return;
    }

    localStorage.setItem(this.SPECIAL_ID_KEY, String(favorite.id));
    this.spencialCity.emit(favorite.name);
  }

  isSpecial(favorite: FavoriteCityDto): boolean {
    return this.getSpecialId() === favorite.id;
  }

  private readFavorites(): FavoriteCityDto[] {
    return JSON.parse(localStorage.getItem(this.FAVORITES_KEY) || '[]');
  }

  private getSpecialId(): number | null {
    const raw = localStorage.getItem(this.SPECIAL_ID_KEY);
    if (!raw) return null;

    const id = Number(raw);
    return Number.isFinite(id) ? id : null;
  }
}
