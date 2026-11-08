import type { ApiClient } from '../../../api/ApiClient';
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

// One entry of testRunData.json: a user and the project (specs folder) it owns
export interface TestRunProject {
  project: string;
  specs: string;
  user: User;
}

// Set per Playwright project in playwright.config.ts
export interface UserOptions {
  user: User;
}

export interface LoginResponse {
  token: string;
  email: string;
}

export interface ClassItem {
  id: number;
  name: string;
}

// Creates classes for a test and deletes them all when the test ends
export interface ClassFactory {
  create(): Promise<ClassItem>;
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

// The fields a user can change in the Edit Student modal
export type StudentUpdate = Pick<Student, 'name' | 'email' | 'grades'>;

export interface Fixtures {
  api: ApiClient;
  classFactory: ClassFactory;
  testClass: ClassItem;
  testStudent: Student;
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
