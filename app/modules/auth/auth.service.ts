import type { AuthCredentials } from './auth.types';

export class AuthClientService {
  static async authenticate(action: 'register' | 'login', body: AuthCredentials) {
    return await $fetch('/api/auth/' + action, {
      method: 'POST',
      body,
    });
  }

  static async logout() {
    return await $fetch('/api/auth/logout', {
      method: 'POST',
      body: {},
    });
  }
}
