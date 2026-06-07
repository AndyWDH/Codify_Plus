export interface UserInfo {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

export class StorageService {
  private prefix = 'codify_plus_';

  getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    localStorage.setItem(this.prefix + key, JSON.stringify(value));
  }

  removeItem(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }

  clear(): void {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(this.prefix));
    keys.forEach(key => localStorage.removeItem(key));
  }

  get token(): string | null {
    return localStorage.getItem(this.prefix + 'token');
  }

  set token(value: string | null) {
    if (value) {
      localStorage.setItem(this.prefix + 'token', value);
    } else {
      localStorage.removeItem(this.prefix + 'token');
    }
  }

  get user(): UserInfo | null {
    return this.getItem<UserInfo>('user');
  }

  set user(value: UserInfo | null) {
    if (value) {
      this.setItem('user', value);
    } else {
      this.removeItem('user');
    }
  }
}

export const storageService = new StorageService();