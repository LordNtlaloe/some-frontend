// components/VitalSignsManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Activity, List, User, Plus, Loader2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { VitalSigns, VitalSignsFormData } from "@/types/vital-signs";
import VitalSignsList from "./vital-signs-list";
import VitalSignsForm from "./vital-signs-form";
import PatientVitalSigns from "./patient-vital-signs";
import VitalSignsCharts from "./vital-signs-chart";

export default function VitalSignsManager() {
  const [vitalSigns, setVitalSigns] = useState<VitalSigns[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVitalSigns, setSelectedVitalSigns] =
    useState<VitalSigns | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("list");

  const fetchVitalSigns = async () => {
    setLoading(true);
    try {
      // In a real app, you might want to fetch recent vital signs
      // For now, we'll rely on the patient-specific views
      setVitalSigns([]);
    } catch (error) {
      console.error("Error fetching vital signs:", error);
      toast.error("Failed to load vital signs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVitalSigns();
  }, []);

  const handleCreateVitalSigns = async (formData: VitalSignsFormData) => {
    const promise = fetch("/api/vital-signs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchVitalSigns();
        setShowForm(false);
        return "Vital signs recorded successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to record vital signs");
      }
    });

    toast.promise(promise, {
      loading: "Recording vital signs...",
      success: (message) => message,
      error: (error) => error.message || "Failed to record vital signs",
    });
  };

  const handleUpdateVitalSigns = async (
    id: string,
    formData: VitalSignsFormData
  ) => {
    const promise = fetch(`/api/vital-signs/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchVitalSigns();
        setSelectedVitalSigns(null);
        setShowForm(false);
        return "Vital signs updated successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update vital signs");
      }
    });

    toast.promise(promise, {
      loading: "Updating vital signs...",
      success: (message) => message,
      error: (error) => error.message || "Failed to update vital signs",
    });
  };

  const handleDeleteVitalSigns = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vital signs record?"))
      return;

    const promise = fetch(`/api/vital-signs/${id}`, {
      method: "DELETE",
    }).then(async (response) => {
      if (response.ok) {
        await fetchVitalSigns();
        return "Vital signs record deleted successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete vital signs");
      }
    });

    toast.promise(promise, {
      loading: "Deleting vital signs...",
      success: (message) => message,
      error: (error) => error.message || "Failed to delete vital signs",
    });
  };

  const getStats = () => {
    const today = new Date().toDateString();
    const todayRecords = vitalSigns.filter(
      (vs) => new Date(vs.recordedAt).toDateString() === today
    );

    return {
      total: vitalSigns.length,
      today: todayRecords.length,
      abnormalBP: vitalSigns.filter(
        (vs) => vs.bloodPressureSystolic && vs.bloodPressureSystolic > 140
      ).length,
      abnormalHR: vitalSigns.filter(
        (vs) => vs.heartRate && (vs.heartRate < 60 || vs.heartRate > 100)
      ).length,
    };
  };

  const stats = getStats();

  if (loading && vitalSigns.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading vital signs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Vital Signs</h1>
            <p className="text-muted-foreground mt-2">
              Monitor and track patient vital signs
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Record Vital Signs
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Records
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today&apos;s Records
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.today}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High BP</CardTitle>
              <Badge variant="destructive">ABNORMAL</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.abnormalBP}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Abnormal HR</CardTitle>
              <Badge variant="secondary">ALERT</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.abnormalHR}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Vital Signs Management</CardTitle>
            <CardDescription>
              View, record, and analyze patient vital signs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-4"
            >
              <TabsList>
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  All Records
                </TabsTrigger>
                <TabsTrigger
                  value="patients"
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  Patient Records
                </TabsTrigger>
                <TabsTrigger value="charts" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Trends & Charts
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <VitalSignsList
                  onEdit={(vitalSigns) => {
                    setSelectedVitalSigns(vitalSigns);
                    setShowForm(true);
                  }}
                  onDelete={handleDeleteVitalSigns}
                />
              </TabsContent>

              <TabsContent value="patients" className="space-y-4">
                <PatientVitalSigns
                  onEdit={(vitalSigns) => {
                    setSelectedVitalSigns(vitalSigns);
                    setShowForm(true);
                  }}
                />
              </TabsContent>

              <TabsContent value="charts" className="space-y-4">
                <VitalSignsCharts />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Vital Signs Form Dialog */}
        <VitalSignsForm
          open={showForm}
          onOpenChange={setShowForm}
          vitalSigns={selectedVitalSigns}
          onSubmit={
            selectedVitalSigns
              ? (data) => handleUpdateVitalSigns(selectedVitalSigns.id, data)
              : handleCreateVitalSigns
          }
          onCancel={() => {
            setSelectedVitalSigns(null);
            setShowForm(false);
          }}
        />
      </div>
    </div>
  );
}
