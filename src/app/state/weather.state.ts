export type City = {
    name: string
}

export type CurrentWeather = {
  tempC: number;
  tempMinC: number;
  tempMaxC: number;
  humidity: number;
  description: string;
  icon: string;
};

export type ForecastDay = {
    dt: number;
    temp: number;
    tempMin: number;
    tempMax: number;
    humidity: number;
    clouds: number;
    weatherMain: string;
    weatherDescription: string;
};

// BehaviorSubject
export type WeatherState = {
  selectedCity: string | null;

  current: CurrentWeather | null;

  forecast5d: ForecastDay[];

  favorites: City[];

  highlightedFavoriteName: string | null;

  // UI state
  loading: boolean;
  error: string | null;
};

export const initialWeatherState: WeatherState = {
  selectedCity: null,
  current: null,
  forecast5d: [],
  favorites: [],
  highlightedFavoriteName: null,
  loading: false,
  error: null
};
