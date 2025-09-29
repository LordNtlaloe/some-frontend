// types/dashboard.ts
export interface DashboardStats {
    totalPatients: number;
    totalStaff: number;
    todayAppointments: number;
    monthlyVisits: number;
    pendingAlerts: number;
    activeMedications: number;
}

export interface RecentActivity {
    visits: Array<{
        id: string;
        date: string;
        type: string;
        patient: {
            firstName: string;
            lastName: string;
        };
        assignedStaff?: {
            firstName: string;
            lastName: string;
        };
    }>;
    alerts: Array<{
        id: string;
        type: string;
        severity: string;
        triggeredAt: string;
        patient: {
            firstName: string;
            lastName: string;
        };
    }>;
}

export interface AnalyticsData {
    analytics: Array<{
        id: string;
        metric: string;
        value: number;
        period: string;
        department?: string;
        date: string;
    }>;
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}