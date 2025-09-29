// types/user.ts
export interface User {
    id: string;
    email: string;
    name?: string;
    role: 'ADMIN' | 'DOCTOR' | 'NURSE' | 'STAFF' | 'PATIENT';
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
    patientProfile?: {
        id: string;
    };
    staffProfile?: {
        id: string;
    };
}

export interface UserWithProfiles extends User {
    patientProfile?: {
        id: string;
        firstName: string;
        lastName: string;
        dateOfBirth: string;
    };
    staffProfile?: {
        id: string;
        firstName: string;
        lastName: string;
        department: string;
    };
}