// types/appointment.ts
export enum VisitType {
  CHECKUP = "CHECKUP",
  EMERGENCY = "EMERGENCY", 
  FOLLOWUP = "FOLLOWUP",
  SPECIALIST = "SPECIALIST",
  ROUTINE = "ROUTINE"
}
export enum AppointmentStatus {
    SCHEDULED = 'SCHEDULED',
    CONFIRMED = 'CONFIRMED',
    CANCELLED = 'CANCELLED',
    COMPLETED = 'COMPLETED',
    NO_SHOW = 'NO_SHOW'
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
}

export interface Appointment {
    id: string;
    patientId: string;
    staffId?: string;
    scheduledAt: string;
    duration: number;
    purpose?: string;
    type: VisitType;
    status: AppointmentStatus;
    notes?: string;
    reminderSent: boolean;
    reminderSentAt?: string;
    patient: {
        firstName: string;
        lastName: string;
        age?: number;
        gender?: string;
        contactInfo?: string;
        user?: {
            email: string;
        };
    };
    assignedStaff?: {
        firstName: string;
        lastName: string;
        department?: string;
        specialization?: string;
    };
}

export interface AppointmentFormData {
    patientId: string;
    staffId?: string;
    scheduledAt: string;
    duration: number;
    purpose?: string;
    type: VisitType;
    status: AppointmentStatus;
    notes?: string;
}