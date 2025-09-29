// types/vital-signs.ts
export interface VitalSigns {
    id: string;
    patientId: string;
    visitId?: string;
    bloodPressureSystolic?: number;
    bloodPressureDiastolic?: number;
    heartRate?: number;
    temperature?: number;
    weight?: number;
    height?: number;
    bmi?: number;
    bloodSugar?: number;
    oxygenSaturation?: number;
    respiratoryRate?: number;
    notes?: string;
    recordedAt: string;
    patient?: {
        firstName: string;
        lastName: string;
        age?: number;
        gender?: string;
    };
    visit?: {
        date: string;
        visitType: string;
    };
}

export interface VitalSignsFormData {
    patientId: string;
    visitId?: string;
    bloodPressureSystolic?: number;
    bloodPressureDiastolic?: number;
    heartRate?: number;
    temperature?: number;
    weight?: number;
    height?: number;
    bloodSugar?: number;
    oxygenSaturation?: number;
    respiratoryRate?: number;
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