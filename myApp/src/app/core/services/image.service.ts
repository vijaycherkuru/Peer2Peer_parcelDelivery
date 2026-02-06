import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, catchError, shareReplay, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ImageService {
  private baseUrl = 'http://44.198.84.209:8087';
  private imageCache = new Map<string, Observable<string>>();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getSecureImageUrl(relativePath: string): Observable<string> {
    if (!relativePath) return of('');
    
    // If it's already a full URL, return as is
    if (relativePath.startsWith('http')) {
      return of(relativePath);
    }

    // Check cache first
    const cacheKey = relativePath;
    if (this.imageCache.has(cacheKey)) {
      return this.imageCache.get(cacheKey)!;
    }

    const token = this.authService.getAccessToken();
    if (!token) {
      console.warn('No access token available for image:', relativePath);
      return of('');
    }

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    const fullUrl = this.baseUrl + relativePath;
    console.log('🖼️ Attempting to load image:', fullUrl);

    // Create the observable and cache it
    const imageObservable = this.http.get(fullUrl, { 
      headers, 
      responseType: 'blob' 
    }).pipe(
      map(blob => {
        console.log('✅ Image loaded successfully:', fullUrl);
        const objectUrl = URL.createObjectURL(blob);
        return objectUrl;
      }),
      catchError(error => {
        console.error('❌ Failed to load secure image:', fullUrl);
        console.error('Error details:', error);
        
        // Log specific error information
        if (error.status === 500) {
          console.error('🚨 Backend Error: Static resource not configured for uploads path');
          console.error('Backend needs to configure static resource handler for /uploads/**');
        } else if (error.status === 404) {
          console.error('🚨 File not found:', relativePath);
        } else if (error.status === 401 || error.status === 403) {
          console.error('🚨 Authentication failed for image request');
        }
        
        return of('');
      }),
      shareReplay(1) // Cache the result
    );

    this.imageCache.set(cacheKey, imageObservable);
    return imageObservable;
  }

  clearCache(): void {
    // Clean up object URLs to prevent memory leaks
    this.imageCache.forEach(observable => {
      observable.subscribe(url => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    });
    this.imageCache.clear();
  }

  // Method to try different image loading approaches
  getImageUrlWithFallback(relativePath: string): Observable<string> {
    if (!relativePath) {
      return of(''); // This will be handled as "no image" case
    }
    
    // Try secure approach first
    return this.getSecureImageUrl(relativePath).pipe(
      switchMap(secureUrl => {
        if (secureUrl) {
          return of(secureUrl);
        }
        
        // Fallback 1: Try with query parameter
        console.log('🔄 Trying fallback: query parameter approach');
        return this.tryQueryParameterApproach(relativePath);
      }),
      catchError(error => {
        console.error('All image loading methods failed:', error);
        // Return a special error indicator instead of empty string
        return of('ERROR_LOADING_IMAGE');
      })
    );
  }

  // Fallback method using query parameter - actually test the URL
  private tryQueryParameterApproach(relativePath: string): Observable<string> {
    const token = this.authService.getAccessToken();
    const baseUrl = this.baseUrl + relativePath;
    
    if (token) {
      const urlWithToken = `${baseUrl}?token=${token}`;
      console.log('🔄 Testing query parameter URL:', urlWithToken);
      
      // Test if the URL actually works
      return this.testImageUrl(urlWithToken).pipe(
        switchMap(works => {
          if (works) {
            return of(urlWithToken);
          } else {
            // Try without token as last resort
            console.log('🔄 Trying without token:', baseUrl);
            return this.testImageUrl(baseUrl).pipe(
              map(worksWithoutToken => worksWithoutToken ? baseUrl : 'ERROR_LOADING_IMAGE')
            );
          }
        }),
        catchError(() => of('ERROR_LOADING_IMAGE'))
      );
    }
    
    // No token, try direct URL
    console.log('🔄 Trying without token:', baseUrl);
    return this.testImageUrl(baseUrl).pipe(
      map(works => works ? baseUrl : 'ERROR_LOADING_IMAGE'),
      catchError(() => of('ERROR_LOADING_IMAGE'))
    );
  }

  // Test if an image URL actually works
  private testImageUrl(url: string): Observable<boolean> {
    return new Observable<boolean>(observer => {
      const img = new Image();
      
      const cleanup = () => {
        img.onload = null;
        img.onerror = null;
      };
      
      img.onload = () => {
        cleanup();
        observer.next(true);
        observer.complete();
      };
      
      img.onerror = () => {
        cleanup();
        observer.next(false);
        observer.complete();
      };
      
      // Set a timeout for the image test
      setTimeout(() => {
        cleanup();
        observer.next(false);
        observer.complete();
      }, 5000); // 5 second timeout for testing
      
      img.src = url;
    });
  }

  // Method to check if image exists (for debugging)
  checkImageExists(relativePath: string): Observable<boolean> {
    if (!relativePath) return of(false);
    
    const token = this.authService.getAccessToken();
    const headers = token ? new HttpHeaders({ 'Authorization': `Bearer ${token}` }) : undefined;
    const fullUrl = this.baseUrl + relativePath;
    
    return this.http.head(fullUrl, { headers, observe: 'response' }).pipe(
      map(response => response.status === 200),
      catchError(error => {
        console.log('Image check failed:', fullUrl, error.status);
        return of(false);
      })
    );
  }

  // Method to preload images
  preloadImages(paths: string[]): void {
    paths.forEach(path => {
      if (path) {
        this.getImageUrlWithFallback(path).subscribe();
      }
    });
  }
}