// components/dashboard/StatsCards.tsx
import {
  Users,
  UserCheck,
  Calendar,
  AlertTriangle,
  Pill,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

interface StatsCardsProps {
  loading?: boolean;
}

interface DashboardStats {
  totalPatients: number;
  totalStaff: number;
  todayAppointments: number;
  monthlyVisits: number;
  pendingAlerts: number;
  activeMedications: number;
}

const statConfigs = [
  {
    key: "totalPatients",
    title: "Total Patients",
    icon: Users,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    description: "Registered patients",
  },
  {
    key: "totalStaff",
    title: "Medical Staff",
    icon: UserCheck,
    color: "text-green-600",
    bgColor: "bg-green-50",
    description: "Active staff members",
  },
  {
    key: "todayAppointments",
    title: "Today's Appointments",
    icon: Calendar,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    description: "Scheduled for today",
  },
  {
    key: "monthlyVisits",
    title: "Monthly Visits",
    icon: TrendingUp,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    description: "This month",
  },
  {
    key: "pendingAlerts",
    title: "Pending Alerts",
    icon: AlertTriangle,
    color: "text-red-600",
    bgColor: "bg-red-50",
    description: "Require attention",
  },
  {
    key: "activeMedications",
    title: "Active Medications",
    icon: Pill,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    description: "Currently prescribed",
  },
];

export function StatsCards({ loading = false }: StatsCardsProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/dashboard/stats");
        if (!response.ok) throw new Error("Failed to fetch stats");
        const data = await response.json();
        setStats(data.stats);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (isLoading || loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statConfigs.map((config) => (
          <Card key={config.key}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4 mt-2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statConfigs.map((config) => (
          <Card key={config.key}>
            <CardContent className="p-6 text-center">
              <div className="text-muted-foreground">Failed to load data</div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {statConfigs.map((config) => {
        const Icon = config.icon;
        const value = stats[config.key as keyof DashboardStats];

        return (
          <Card key={config.key} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {config.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${config.bgColor}`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{value.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {config.description}
              </p>
              {config.key === "pendingAlerts" && value > 0 && (
                <Badge variant="destructive" className="mt-2">
                  Attention Required
                </Badge>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
