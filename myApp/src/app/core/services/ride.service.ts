import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateRideRequest {
  from: string;
  to: string;
  date: string;
  time: string;
  vehicleType: string;
  luggageSpace: 'SMALL' | 'MEDIUM' | 'LARGE';
  drivingLicenseNumber: string;
  rideUserId: string;
}

export interface Ride {
  id: string;
  rideUserId: string;
  from: string;
  to: string;
  date: string;
  time: string;
  vehicleType: string;
  luggageSpace: string;
  drivingLicenseNumber: string;
  status: string;
  assignedRequests?: number;
  createdAt: string;
}

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RideService {
  private apiUrl = 'http://44.198.84.209:8086/api/v1/rides';

  constructor(private http: HttpClient) {}

  createRide(rideData: CreateRideRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}`, rideData);
  }

  getMyRides(): Observable<Ride[]> {
    return this.http.get<Ride[]>(`${this.apiUrl}/my`);
  }

  updateRide(rideId: number, rideData: CreateRideRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${rideId}`, rideData);
  }

  deleteRide(rideId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${rideId}`);
  }

  updateRideById(rideId: string, rideData: CreateRideRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${rideId}`, rideData);
  }

  searchRidesWithFare(searchParams: {
    from: string;
    to: string;
    date: string;
    luggageSpace?: string;
    goodsWeightInKg?: number;
    goodsQuantity?: number;
  }): Observable<SearchRideResult[]> {
    let params = `from=${encodeURIComponent(searchParams.from)}&to=${encodeURIComponent(searchParams.to)}&date=${searchParams.date}`;
    
    if (searchParams.luggageSpace) {
      params += `&luggageSpace=${searchParams.luggageSpace}`;
    }
    if (searchParams.goodsWeightInKg) {
      params += `&goodsWeightInKg=${searchParams.goodsWeightInKg}`;
    }
    if (searchParams.goodsQuantity) {
      params += `&goodsQuantity=${searchParams.goodsQuantity}`;
    }

    return this.http.get<SearchRideResult[]>(`${this.apiUrl}/search-with-fare?${params}`);
  }
}

export interface SearchRideResult {
  rideId: string;
  from: string;
  to: string;
  date: string;
  time: string;
  vehicleType: string;
  luggageSpace: string;
  availableSpaceInKg: number;
  estimatedFare: number;
  rideUserId: string;
  username: string | null;
  phone: string | null;
  goodsQuantity: number;
}
