export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  COMPANY = 'COMPANY',
  ADMIN = 'ADMIN'
}

export enum ClassLevel {
  SECONDE = '2PMIA',
  PREMIERE = '1MSPC',
  TERMINALE = 'TMSPC'
}

export enum AppStatus {
  PENDING = 'En attente',
  VALIDATED = 'Validée',
  REFUSED = 'Refusée'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  level?: ClassLevel; // Only for students
  skills?: string[]; // Only for students
}

export interface Period {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  level: ClassLevel;
}

export interface Company {
  id: string;
  name: string;
  siret: string;
  address: string;
  zipCode?: string;
  city: string;
  sector: string; // Added sector field
  description: string;
  history: string[]; // List of past student names or dates
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  companyId: string;
  companyName: string;
  periodId: string;
  periodLabel: string;
  status: AppStatus;
  cvContent?: string;
  coverLetterContent?: string;
  submissionDate: string;
}

export interface GenerateDocsParams {
  studentName: string;
  companyName: string;
  companyAddress: string;
  periodDates: string;
  studentLevel: string;
  skills: string[];
}