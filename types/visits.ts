// types/visit.ts
export enum VisitType {
  CONSULTATION = 'CONSULTATION',
  FOLLOW_UP = 'FOLLOW_UP',
  EMERGENCY = 'EMERGENCY',
  ROUTINE_CHECKUP = 'ROUTINE_CHECKUP',
  SURGERY = 'SURGERY'
}

export interface VitalSigns {
  id: string;
  visitId: string;
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  height?: number;
  weight?: number;
  bmi?: number;
  createdAt: string;
}

export interface Treatment {
  id: string;
  visitId: string;
  name: string;
  description?: string;
  cost?: number;
  createdAt: string;
}

export interface LabResult {
  id: string;
  visitId: string;
  testName: string;
  result?: string;
  normalRange?: string;
  units?: string;
  createdAt: string;
}

export interface Diagnosis {
  id: string;
  visitId: string;
  code?: string;
  description: string;
  createdAt: string;
}

export interface Prescription {
  id: string;
  visitId: string;
  medication: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
  createdAt: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  age?: number;
  gender?: string;
  contactInfo?: string;
  user?: {
    email: string;
  };
}

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  department?: string;
  specialization?: string;
  email?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Visit {
  id: string;
  patientId: string;
  staffId?: string;
  date: string;
  visitType: VisitType;
  chiefComplaint?: string;
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  notes?: string;
  followUpRequired: boolean;
  followUpDate?: string;
  patient: {
    firstName: string;
    lastName: string;
    age?: number;
    gender?: string;
    contactInfo?: string;
  };
  assignedStaff?: {
    firstName: string;
    lastName: string;
    department?: string;
    specialization?: string;
  };
  vitalSigns: VitalSigns[];
  treatments: Treatment[];
  labResults: LabResult[];
  diagnoses: Diagnosis[];
  prescriptions: Prescription[];
}

export interface VisitFormData {
  patientId: string;
  staffId?: string;
  date: string;
  visitType: VisitType;
  chiefComplaint?: string;
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  notes?: string;
  followUpRequired: boolean;
  followUpDate?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}