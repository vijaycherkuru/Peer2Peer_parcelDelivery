import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private readonly ROLE_KEY = 'userRole';
  private roleSubject = new BehaviorSubject<string>(this.getCurrentRole());

  constructor() {}

  getCurrentRole(): string {
    return localStorage.getItem(this.ROLE_KEY) || '';
  }

  setRole(role: string): void {
    localStorage.setItem(this.ROLE_KEY, role);
    this.roleSubject.next(role);
  }

  getRoleObservable(): Observable<string> {
    return this.roleSubject.asObservable();
  }

  switchRole(): string {
    const currentRole = this.getCurrentRole();
    const newRole = currentRole === 'customer' ? 'haulmate' : 'customer';
    this.setRole(newRole);
    return newRole;
  }

  clearRole(): void {
    localStorage.removeItem(this.ROLE_KEY);
    this.roleSubject.next('');
  }
}
