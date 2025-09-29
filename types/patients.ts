// types/patient.ts
export interface Patient {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    age: number;
    gender: string;
    contactInfo: string;
    address?: string;
    emergencyContact?: string;
    bloodType?: string;
    allergies?: string;
    chronicConditions?: string;
    medicalHistory?: string;
    createdAt: string;
    updatedAt: string;
    user: {
        email: string;
        name: string;
        role: string;
        isVerified: boolean;
    };
    visits: Visit[];
    vitalSigns: VitalSign[];
    healthAlerts: HealthAlert[];
    _count: {
        visits: number;
        healthAlerts: number;
    };
}

export interface Visit {
    id: string;
    date: string;
    visitType: string;
    vitalSigns: VitalSign[];
    treatments: Treatment[];
    labResults: LabResult[];
    diagnoses: Diagnosis[];
}

export interface VitalSign {
    id: string;
    recordedAt: string;
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    respiratoryRate: number;
    oxygenSaturation: number;
}

export interface HealthAlert {
    id: string;
    type: string;
    message: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    isResolved: boolean;
    triggeredAt: string;
}

export interface Treatment {
    id: string;
    name: string;
    dosage: string;
    frequency: string;
}

export interface LabResult {
    id: string;
    testName: string;
    result: string;
    unit: string;
    normalRange: string;
}

export interface Diagnosis {
    id: string;
    condition: string;
    code: string;
}