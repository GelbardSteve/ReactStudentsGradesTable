import { NewStudent } from '../types/interfaces/interfaces';

// Unique per test and run, so parallel tests never share data
export const uniqueName = (prefix: string) =>
  `e2e-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// Unique values for a new student; pass fields to override them, e.g. uniqueStudent({ grades: 'Essay: 95' })
export const uniqueStudent = (overrides: Partial<NewStudent> = {}): NewStudent => {
  const name = uniqueName('student');
  return {
    name,
    student_number: Math.floor(Math.random() * 900_000) + 100_000,
    email: `${name}@example.com`,
    grades: 'Algebra: 92, Geometry: 88',
    ...overrides,
  };
};
