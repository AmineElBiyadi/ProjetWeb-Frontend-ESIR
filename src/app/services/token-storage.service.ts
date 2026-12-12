import { Injectable } from '@angular/core';

const TOKEN_KEY = 'token';
const IS_LOGGED_IN = 'isLoggedIn';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  public clear(): void {
    localStorage.clear();
  }

  public save(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(IS_LOGGED_IN, 'true');
  }

  public getToken(): string {
    return localStorage.getItem(TOKEN_KEY) ?? '';
  }

  public isLogged(): boolean {
    return localStorage.getItem(IS_LOGGED_IN) === 'true';
  }

  public getUserId(): number | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      const payloadPart = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(payloadPart));
      const id = Number(payload.username);
      return Number.isInteger(id) ? id : null;
    } catch {
      return null;
    }
  }
}