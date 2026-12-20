import { Deleted, NewStudent, Student, StudentUpdate } from '../../src/types/interfaces/interfaces';
import { ApiClient } from '../apiClient/apiClient';

// The /students endpoints of the API (and the students of a class)
export class StudentsService {
  constructor(private readonly client: ApiClient) {}

  list(classId: number): Promise<Student[]> {
    return this.client.get<Student[]>(`/classes/${classId}/students`);
  }

  create(classId: number, student: NewStudent): Promise<Student> {
    return this.client.post<Student>(`/classes/${classId}/students`, student);
  }

  update(id: number, changes: Partial<StudentUpdate>): Promise<Student> {
    return this.client.put<Student>(`/students/${id}`, changes);
  }

  setFavorite(id: number, favorite: boolean): Promise<void> {
    return this.client.post(`/students/${id}/favorite`, { favorites: favorite });
  }

  listFavorites(): Promise<Student[]> {
    return this.client.get<Student[]>('/students/favorites');
  }

  delete(id: number): Promise<Deleted> {
    return this.client.delete<Deleted>(`/students/${id}`);
  }

  // For cleanup: a student the test already deleted (404) counts as deleted
  deleteIfExists(id: number): Promise<void> {
    return this.client.deleteIfExists(`/students/${id}`);
  }
}
