import type { APIRequestContext } from '@playwright/test';
import type { ApiClient } from '../../../api/apiClient/apiClient';
import type { ClassesService } from '../../../api/services/classesService';
import type { StudentsService } from '../../../api/services/studentsService';
import type { LoginPage } from '../../pages/login/LoginPage';
import type { FavoritesPage } from '../../pages/favorite/FavoritesPage';
import type { ClassesPage } from '../../pages/table/ClassesPage';
import type { EditStudentModal } from '../../pages/table/EditStudentModal';
import type { GradesModal } from '../../pages/table/GradesModal';
import type { StudentsPage } from '../../pages/table/StudentsPage';
import type { AllureStatus } from '../enums/enums';

export interface User {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  email: string;
}

export interface LogoutResponse {
  loggedOut: boolean;
}

export interface ClassItem {
  id: number;
  name: string;
  // Only in GET /classes
  student_count?: number;
}

// DELETE /classes/:id and /students/:id
export interface Deleted {
  deleted: boolean;
}

// A student as the API returns it (POST/PUT /students)
export interface Student {
  id: number;
  class_id: number;
  name: string;
  student_number: number;
  email: string;
  // Free text like "Algebra: 92, Geometry: 88"
  grades: string;
  favorites: number;
}

// What is sent to create a student (POST /classes/:classId/students)
export type NewStudent = Pick<Student, 'name' | 'student_number' | 'email' | 'grades'>;

// The fields a user can change in the Edit Student modal
export type StudentUpdate = Pick<Student, 'name' | 'email' | 'grades'>;

// Fixtures for API tests (fixtures/api.fixtures.ts)
export interface ApiFixtures {
  classesService: ClassesService;
  studentsService: StudentsService;
  testClass: ClassItem;
  testStudent: Student;
}

// Created once per worker and shared by all its tests
export interface ApiWorkerFixtures {
  apiRequest: APIRequestContext;
  api: ApiClient;
}

// Fixtures for UI tests (fixtures/ui.fixtures.ts)
export interface UiFixtures {
  loginPage: LoginPage;
  classesPage: ClassesPage;
  studentsPage: StudentsPage;
  editStudentModal: EditStudentModal;
  gradesModal: GradesModal;
  favoritesPage: FavoritesPage;
  failureAnalysis: void;
}

export interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
}

// allure-report/widgets/summary.json
export interface AllureReportSummary {
  statistic: Record<AllureStatus, number> & { total: number };
  time: { duration: number };
}

// allure-report/data/test-cases/*.json
export interface AllureTestCase {
  fullName: string;
  status: AllureStatus;
  retry: boolean;
  flaky: boolean;
  time: { duration: number };
  statusMessage?: string;
  descriptionHtml?: string;
  labels: { name: string; value: string }[];
}
