import { APIRequestContext, APIResponse, expect } from '@playwright/test';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export class ApiClient {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  setToken(token: string) {
    this.token = token;
  }

  // The raw response, not checked: for tests that expect an error status (401, 404, 409...)
  send(method: Method, path: string, data?: unknown): Promise<APIResponse> {
    return this.request.fetch(path, { method, data, headers: this.headers() });
  }

  async get<T>(path: string): Promise<T> {
    return this.parse<T>(await this.send('GET', path));
  }

  async post<T>(path: string, data?: unknown): Promise<T> {
    return this.parse<T>(await this.send('POST', path, data));
  }

  async put<T>(path: string, data?: unknown): Promise<T> {
    return this.parse<T>(await this.send('PUT', path, data));
  }

  async delete<T>(path: string): Promise<T> {
    return this.parse<T>(await this.send('DELETE', path));
  }

  // For cleanup: an item the test already deleted (404) counts as deleted
  async deleteIfExists(path: string): Promise<void> {
    const response = await this.send('DELETE', path);
    if (response.status() !== 404) expect(response, `${response.url()} -> ${response.status()}`).toBeOK();
  }

  private headers(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  private async parse<T>(response: APIResponse): Promise<T> {
    expect(response, `${response.url()} -> ${response.status()}`).toBeOK();
    return response.json() as Promise<T>;
  }
}
