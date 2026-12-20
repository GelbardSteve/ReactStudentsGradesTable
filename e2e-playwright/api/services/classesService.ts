import { ClassItem, Deleted } from '../../src/types/interfaces/interfaces';
import { ApiClient } from '../apiClient/apiClient';

// The /classes endpoints of the API
export class ClassesService {
  constructor(private readonly client: ApiClient) {}

  list(): Promise<ClassItem[]> {
    return this.client.get<ClassItem[]>('/classes');
  }

  get(id: number): Promise<ClassItem> {
    return this.client.get<ClassItem>(`/classes/${id}`);
  }

  create(name: string): Promise<ClassItem> {
    return this.client.post<ClassItem>('/classes', { name });
  }

  rename(id: number, name: string): Promise<ClassItem> {
    return this.client.put<ClassItem>(`/classes/${id}`, { name });
  }

  delete(id: number): Promise<Deleted> {
    return this.client.delete<Deleted>(`/classes/${id}`);
  }

  // For cleanup: a class the test already deleted (404) counts as deleted
  deleteIfExists(id: number): Promise<void> {
    return this.client.deleteIfExists(`/classes/${id}`);
  }
}
