import type { HttpClient } from '@/core';
import type { Credentials, ProfileUpdate, User } from '../model/types';

/** Data-access layer of the auth feature: the only place that knows the endpoints. */
export interface AuthApi {
  login(credentials: Credentials): Promise<{ token: string; user: User }>;
  me(): Promise<User>;
  updateProfile(patch: ProfileUpdate): Promise<User>;
  setToken(token: string | null): void;
}

export function createAuthApi(http: HttpClient): AuthApi {
  return {
    login: (c) => http.post('/auth/login', c),
    me: () => http.get('/auth/me'),
    updateProfile: (patch) => http.patch('/users/me', patch),
    setToken: (t) => http.setAuthToken(t),
  };
}
