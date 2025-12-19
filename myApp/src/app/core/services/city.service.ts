import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface City {
  id: number;
  name: string;
  district: string;
}

@Injectable({
  providedIn: 'root'
})
export class CityService {
  private readonly CITIES_STORAGE_KEY = 'cities_telangana';
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Fetch cities from API and store in localStorage
   * Note: This API doesn't require authentication
   */
  fetchAndStoreCities(): Observable<City[]> {
    return this.http.get<City[]>(`${this.apiUrl}/cities`).pipe(
      tap(cities => {
        this.storeCities(cities);
      }),
      catchError(error => {
        console.error('Error fetching cities:', error);
        // Return cached cities if API fails
        return of(this.getCitiesFromStorage());
      })
    );
  }

  /**
   * Store cities in localStorage
   */
  private storeCities(cities: City[]): void {
    try {
      localStorage.setItem(this.CITIES_STORAGE_KEY, JSON.stringify(cities));
    } catch (error) {
      console.error('Error storing cities in localStorage:', error);
    }
  }

  /**
   * Get cities from localStorage
   */
  getCitiesFromStorage(): City[] {
    try {
      const citiesJson = localStorage.getItem(this.CITIES_STORAGE_KEY);
      return citiesJson ? JSON.parse(citiesJson) : [];
    } catch (error) {
      console.error('Error reading cities from localStorage:', error);
      return [];
    }
  }

  /**
   * Search cities by name or district
   */
  searchCities(query: string): City[] {
    const cities = this.getCitiesFromStorage();
    if (!query || query.trim() === '') {
      return cities;
    }

    const searchTerm = query.toLowerCase().trim();
    return cities.filter(city => 
      city.name.toLowerCase().includes(searchTerm) || 
      city.district.toLowerCase().includes(searchTerm)
    );
  }

  /**
   * Get city display name (City, District)
   */
  getCityDisplayName(city: City): string {
    return `${city.name}, ${city.district}`;
  }

  /**
   * Clear cities from localStorage
   */
  clearCities(): void {
    localStorage.removeItem(this.CITIES_STORAGE_KEY);
  }
}
