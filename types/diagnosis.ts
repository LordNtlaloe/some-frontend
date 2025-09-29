// types/diagnosis.ts
export interface Diagnosis {
    id: string;
    patientId: string;
    visitId?: string;
    icd10Code?: string;
    name: string;
    description?: string;
    isChronic: boolean;
    isActive: boolean;
    resolvedAt?: string;
    date: string;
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

export interface DiagnosisFormData {
    patientId: string;
    visitId?: string;
    icd10Code?: string;
    name: string;
    description?: string;
    isChronic: boolean;
    isActive: boolean;
    resolvedAt?: string;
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