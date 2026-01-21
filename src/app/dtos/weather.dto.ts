export class WeatherResponseDto {
  current: WeatherCurrentDto = new WeatherCurrentDto;
  forecast: WeatherForecastDayDto[] = [];
}

export class WeatherCurrentDto {
  name!: string;
  dt!: number;
  main: WeatherMainDto = new WeatherMainDto;
  weather: WeatherWeatherDto = new WeatherWeatherDto;
  coords: WeatherCoordsDto = new WeatherCoordsDto;
}

export class WeatherMainDto {
  temp!: number;
  temp_min!: number;
  temp_max!: number;
  humidity!: number;
}

export class WeatherWeatherDto {
  icon!: string;
  description!: string;
}

export class WeatherForecastDayDto {
  dt!: number;
  temp!: number;
  icon!: string;
  weatherDescription!: string;
  tempMin!: number;
  tempMax!: number;
  humidity!: number;
}

export class WeatherCoordsDto {
  lat!: number;
  lon!: number
}
