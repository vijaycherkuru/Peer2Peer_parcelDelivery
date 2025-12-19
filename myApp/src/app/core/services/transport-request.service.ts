import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateTransportRequest {
  senderUserId: string;
  rideUserId: string;
  rideId: string;
  goodsDescription: string;
  goodsType: string;
  weight: number;
  goodsQuantity: number;
  requiredSpace: 'SMALL' | 'MEDIUM' | 'LARGE';
  from: string;
  to: string;
  fare: number;
  specialInstructions?: string;
  deliveryDate: string;
}

export interface TransportRequestResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    senderUserId: string;
    rideUserId: string;
    rideId: string;
    goodsDescription: string;
    goodsType: string;
    weight: number;
    goodsQuantity: number;
    requiredSpace: string;
    from: string;
    to: string;
    status: string;
    fare: number;
    goodsPhotos: string[];
    createdAt: string;
    updatedAt: string;
  };
}

export interface MyRequest {
  id: string;
  senderUserId: string;
  rideUserId: string;
  rideId: string;
  goodsDescription: string;
  goodsType: string;
  weight: number;
  goodsQuantity: number;
  requiredSpace: string;
  from: string;
  to: string;
  fromLatitude: number;
  fromLongitude: number;
  toLatitude: number;
  toLongitude: number;
  fare: number;
  specialInstructions: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  deliveryDate: string;
  rejectionReason: string | null;
  goodsPhoto1Url: string;
  goodsPhoto2Url: string;
  driverName: string;
  driverPhoneNumber: string;
  senderName: string;
}

export interface MyRequestsResponse {
  timestamp: string;
  status: number;
  message: string;
  data: {
    content: MyRequest[];
    pageable: any;
    totalElements: number;
    totalPages: number;
    last: boolean;
    size: number;
    number: number;
    sort: any;
    numberOfElements: number;
    first: boolean;
    empty: boolean;
  };
}

@Injectable({
  providedIn: 'root'
})
export class TransportRequestService {
  private apiUrl = 'http://44.198.84.209:8087/api/v1/requests';

  constructor(private http: HttpClient) {}

  createTransportRequest(
    requestData: CreateTransportRequest,
    photo1: File,
    photo2: File
  ): Observable<TransportRequestResponse> {
    const formData = new FormData();
    
    // Add JSON request data as Blob with correct content type
    const requestBlob = new Blob([JSON.stringify(requestData)], { 
      type: 'application/json' 
    });
    formData.append('request', requestBlob);
    
    // Add photos with correct content type
    formData.append('goodsPhoto1', photo1, photo1.name);
    formData.append('goodsPhoto2', photo2, photo2.name);

    // Don't set Content-Type header - let browser set it with boundary
    return this.http.post<TransportRequestResponse>(this.apiUrl, formData);
  }

  getMyRequests(): Observable<MyRequestsResponse> {
    return this.http.post<MyRequestsResponse>(`${this.apiUrl}/my-requests`, {});
  }
}
