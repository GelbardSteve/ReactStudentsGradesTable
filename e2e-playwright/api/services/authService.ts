import { LoginResponse, LogoutResponse, User } from '../../src/types/interfaces/interfaces';
import { ApiClient } from '../apiClient/apiClient';

// The /auth endpoints of the API
export class AuthService {
  constructor(private readonly client: ApiClient) {}

  login(user: User): Promise<LoginResponse> {
    return this.client.post<LoginResponse>('/auth/login', user);
  }

  // Ends the session of the token the client holds
  logout(): Promise<LogoutResponse> {
    return this.client.post<LogoutResponse>('/auth/logout');
  }
}
