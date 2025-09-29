// types/staff.ts
export interface Staff {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    department: string;
    specialization?: string;
    licenseNumber?: string;
    contactInfo: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    user: {
        email: string;
        name: string;
        role: string;
        isVerified: boolean;
    };
    assignedVisits: AssignedVisit[];
    _count: {
        assignedVisits: number;
    };
}

export interface AssignedVisit {
    id: string;
    date: string;
    visitType: string;
    patient: {
        firstName: string;
        lastName: string;
    };
}