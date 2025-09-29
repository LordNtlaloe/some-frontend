// components/HealthAlertsManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Plus,
  Search,
  Filter,
  Bell,
  AlertTriangle,
  CheckCircle,
  User,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HealthAlertsList } from "./health-alerts-list";
import { HealthAlertsCalendar } from "./health-alert-calendar";
import { HealthAlertForm } from "./health-alerts-form";
import { TrendAnalysis } from "./health-alert-analytics";

interface Patient {
  firstName: string;
  lastName: string;
  age?: number;
  gender?: string;
}

export interface HealthAlert {
  id: string;
  patientId: string;
  type: string;
  title: string;
  message: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  relatedData?: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  isResolved: boolean;
  resolvedAt?: string;
  triggeredAt: string;
  patient?: Patient;
}

export interface HealthAlertFormData {
  patientId: string;
  type: string;
  title: string;
  message: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  relatedData?: string;
  acknowledged?: boolean;
  acknowledgedBy?: string;
  isResolved?: boolean;
}

export default function HealthAlertsManager() {
  const [activeTab, setActiveTab] = useState<
    "alerts" | "calendar" | "create" | "statistics"
  >("alerts");
  const [alerts, setAlerts] = useState<HealthAlert[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/health-alerts");
      const data = await response.json();
      setAlerts(data.healthAlerts || data);
    } catch (error) {
      console.error("Error fetching health alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientAlerts = async (patientId: string) => {
    try {
      const response = await fetch(`/api/health-alerts/patient/${patientId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching patient alerts:", error);
    }
  };

  const createHealthAlert = async (formData: HealthAlertFormData) => {
    try {
      const response = await fetch("/api/health-alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newAlert = await response.json();
        setAlerts((prev) => [...prev, newAlert]);
        return newAlert;
      }
    } catch (error) {
      console.error("Error creating health alert:", error);
    }
  };

  const updateHealthAlert = async (
    id: string,
    formData: Partial<HealthAlertFormData>
  ) => {
    try {
      const response = await fetch(`/api/health-alerts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedAlert = await response.json();
        setAlerts((prev) => prev.map((a) => (a.id === id ? updatedAlert : a)));
        return updatedAlert;
      }
    } catch (error) {
      console.error("Error updating health alert:", error);
    }
  };

  const deleteHealthAlert = async (id: string) => {
    try {
      const response = await fetch(`/api/health-alerts/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAlerts((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (error) {
      console.error("Error deleting health alert:", error);
    }
  };

  const acknowledgeAlert = async (id: string, acknowledgedBy: string) => {
    try {
      const response = await fetch(`/api/health-alerts/${id}/acknowledge`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ acknowledgedBy }),
      });

      if (response.ok) {
        const updatedAlert = await response.json();
        setAlerts((prev) => prev.map((a) => (a.id === id ? updatedAlert : a)));
      }
    } catch (error) {
      console.error("Error acknowledging alert:", error);
    }
  };

  const resolveAlert = async (id: string) => {
    try {
      const response = await fetch(`/api/health-alerts/${id}/resolve`, {
        method: "PATCH",
      });

      if (response.ok) {
        const updatedAlert = await response.json();
        setAlerts((prev) => prev.map((a) => (a.id === id ? updatedAlert : a)));
      }
    } catch (error) {
      console.error("Error resolving alert:", error);
    }
  };

  const getAlertStats = () => {
    const total = alerts.length;
    const critical = alerts.filter(
      (a) => a.severity === "CRITICAL" && !a.isResolved
    ).length;
    const high = alerts.filter(
      (a) => a.severity === "HIGH" && !a.isResolved
    ).length;
    const unacknowledged = alerts.filter(
      (a) => !a.acknowledged && !a.isResolved
    ).length;

    return { total, critical, high, unacknowledged };
  };

  const stats = getAlertStats();

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Health Alerts Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Monitor and manage patient health alerts and notifications
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {stats.total} total
            </Badge>
            {stats.critical > 0 && (
              <Badge variant="destructive" className="text-sm">
                {stats.critical} critical
              </Badge>
            )}
            {stats.unacknowledged > 0 && (
              <Badge variant="outline" className="text-sm">
                {stats.unacknowledged} unacknowledged
              </Badge>
            )}
          </div>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Health Alerts</CardTitle>
                <CardDescription>
                  View and manage all health alerts across patients
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs
              value={activeTab}
              onValueChange={(value: any) => setActiveTab(value)}
              className="w-full"
            >
              <div className="px-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger
                    value="alerts"
                    className="flex items-center gap-2"
                  >
                    <Bell className="w-4 h-4" />
                    Alerts List
                  </TabsTrigger>
                  <TabsTrigger
                    value="calendar"
                    className="flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Calendar
                  </TabsTrigger>
                  <TabsTrigger
                    value="statistics"
                    className="flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Statistics
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    New Alert
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="alerts" className="p-6 space-y-4">
                <HealthAlertsList
                  alerts={alerts}
                  loading={loading}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  onUpdate={updateHealthAlert}
                  onDelete={deleteHealthAlert}
                  onAcknowledge={acknowledgeAlert}
                  onResolve={resolveAlert}
                />
              </TabsContent>

              <TabsContent value="calendar" className="p-6 space-y-4">
                <HealthAlertsCalendar
                  alerts={alerts}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                />
              </TabsContent>

              <TabsContent value="statistics" className="p-6 space-y-4">
                <TrendAnalysis trends={alerts}  />
              </TabsContent>

              <TabsContent value="create" className="p-6 space-y-4">
                <HealthAlertForm onSubmit={createHealthAlert} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
