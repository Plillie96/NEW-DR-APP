import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface WeatherData {
  weather: string;
  temperature: number;
  weatherSource: string;
}

@Injectable()
export class WeatherService {
  private readonly apiKey = process.env.OPENWEATHER_API_KEY || 'demo';
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5/weather';

  async getWeather(lat: number, lon: number): Promise<WeatherData> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          lat,
          lon,
          appid: this.apiKey,
          units: 'imperial', // Fahrenheit
        },
      });

      const data = response.data;
      return {
        weather: data.weather[0]?.main || 'Unknown',
        temperature: Math.round(data.main?.temp || 0),
        weatherSource: 'OpenWeatherMap',
      };
    } catch (error) {
      console.error('Weather API error:', error);
      // Return default values if API fails
      return {
        weather: 'N/A',
        temperature: 0,
        weatherSource: 'Manual',
      };
    }
  }

  async getWeatherByZip(zipCode: string, countryCode: string = 'US'): Promise<WeatherData> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          zip: `${zipCode},${countryCode}`,
          appid: this.apiKey,
          units: 'imperial',
        },
      });

      const data = response.data;
      return {
        weather: data.weather[0]?.main || 'Unknown',
        temperature: Math.round(data.main?.temp || 0),
        weatherSource: 'OpenWeatherMap',
      };
    } catch (error) {
      console.error('Weather API error:', error);
      return {
        weather: 'N/A',
        temperature: 0,
        weatherSource: 'Manual',
      };
    }
  }
}
