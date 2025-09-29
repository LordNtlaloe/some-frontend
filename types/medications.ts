// types/medication.ts
export interface Medication {
    id: string;
    patientId: string;
    name: string;
    dosage: string;
    frequency: string;
    route?: string;
    purpose?: string;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    prescribedBy?: string;
    notes?: string;
    patient?: {
        firstName: string;
        lastName: string;
        age?: number;
        gender?: string;
    };
}

export interface MedicationFormData {
    patientId: string;
    name: string;
    dosage: string;
    frequency: string;
    route?: string;
    purpose?: string;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    prescribedBy?: string;
    notes?: string;
}

export interface PaginationInfo {
    page: number;
    limit: number;
    total: number;
    pages: number;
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