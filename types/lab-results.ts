// types/lab-results.ts
export interface LabResult {
    id: string;
    patientId: string;
    visitId?: string;
    testName: string;
    testCategory: string;
    resultValue: string;
    normalRange?: string;
    units?: string;
    isAbnormal: boolean;
    notes?: string;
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

export interface LabResultFormData {
    patientId: string;
    visitId?: string;
    testName: string;
    testCategory: string;
    resultValue: string;
    normalRange?: string;
    units?: string;
    isAbnormal: boolean;
    notes?: string;
}

export interface LabStats {
    categories: Array<{
        testCategory: string;
        _count: { id: number };
        _max: { date: string };
    }>;
    abnormalCount: number;
    totalTests: number;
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