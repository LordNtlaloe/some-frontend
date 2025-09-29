// components/DiagnosesManager.tsx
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
import { Stethoscope, List, User, Plus, Loader2, Activity } from "lucide-react";
import { toast } from "sonner";
import { Diagnosis, DiagnosisFormData } from "@/types/diagnosis";
import DiagnosesList from "./diagnosis-list";
import DiagnosisForm from "./diagnosis-form";
import PatientDiagnoses from "./patient-diagonoses";

export default function DiagnosesManager() {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<Diagnosis | null>(
    null
  );
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("list");

  const fetchDiagnoses = async () => {
    setLoading(true);
    try {
      // In a real app, you might want to fetch recent diagnoses
      // For now, we'll rely on the patient-specific views
      setDiagnoses([]);
    } catch (error) {
      console.error("Error fetching diagnoses:", error);
      toast.error("Failed to load diagnoses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnoses();
  }, []);

  const handleCreateDiagnosis = async (formData: DiagnosisFormData) => {
    const promise = fetch("/api/diagnoses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchDiagnoses();
        setShowForm(false);
        return "Diagnosis recorded successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to record diagnosis");
      }
    });

    toast.promise(promise, {
      loading: "Recording diagnosis...",
      success: (message) => message,
      error: (error) => error.message || "Failed to record diagnosis",
    });
  };

  const handleUpdateDiagnosis = async (
    id: string,
    formData: DiagnosisFormData
  ) => {
    const promise = fetch(`/api/diagnoses/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchDiagnoses();
        setSelectedDiagnosis(null);
        setShowForm(false);
        return "Diagnosis updated successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update diagnosis");
      }
    });

    toast.promise(promise, {
      loading: "Updating diagnosis...",
      success: (message) => message,
      error: (error) => error.message || "Failed to update diagnosis",
    });
  };

  const handleDeleteDiagnosis = async (id: string) => {
    if (!confirm("Are you sure you want to delete this diagnosis?")) return;

    const promise = fetch(`/api/diagnoses/${id}`, {
      method: "DELETE",
    }).then(async (response) => {
      if (response.ok) {
        await fetchDiagnoses();
        return "Diagnosis deleted successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete diagnosis");
      }
    });

    toast.promise(promise, {
      loading: "Deleting diagnosis...",
      success: (message) => message,
      error: (error) => error.message || "Failed to delete diagnosis",
    });
  };

  const getStats = () => {
    const activeDiagnoses = diagnoses.filter((d) => d.isActive);
    const chronicDiagnoses = diagnoses.filter((d) => d.isChronic);
    const resolvedDiagnoses = diagnoses.filter((d) => !d.isActive);

    return {
      total: diagnoses.length,
      active: activeDiagnoses.length,
      chronic: chronicDiagnoses.length,
      resolved: resolvedDiagnoses.length,
    };
  };

  const stats = getStats();

  if (loading && diagnoses.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading diagnoses...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">
              Patient Diagnoses
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage and track patient medical diagnoses
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Diagnosis
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Diagnoses
              </CardTitle>
              <Stethoscope className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Diagnoses
              </CardTitle>
              <Badge variant="default">ACTIVE</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Chronic Conditions
              </CardTitle>
              <Badge variant="secondary">CHRONIC</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.chronic}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <Badge variant="outline">RESOLVED</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.resolved}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Diagnoses Management</CardTitle>
            <CardDescription>
              View, record, and manage patient medical diagnoses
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
                  All Diagnoses
                </TabsTrigger>
                <TabsTrigger
                  value="patients"
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  Patient Diagnoses
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <DiagnosesList
                  onEdit={(diagnosis) => {
                    setSelectedDiagnosis(diagnosis);
                    setShowForm(true);
                  }}
                  onDelete={handleDeleteDiagnosis}
                />
              </TabsContent>

              <TabsContent value="patients" className="space-y-4">
                <PatientDiagnoses
                  onEdit={(diagnosis) => {
                    setSelectedDiagnosis(diagnosis);
                    setShowForm(true);
                  }}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Diagnosis Form Dialog */}
        <DiagnosisForm
          open={showForm}
          onOpenChange={setShowForm}
          diagnosis={selectedDiagnosis}
          onSubmit={
            selectedDiagnosis
              ? (data) => handleUpdateDiagnosis(selectedDiagnosis.id, data)
              : handleCreateDiagnosis
          }
          onCancel={() => {
            setSelectedDiagnosis(null);
            setShowForm(false);
          }}
        />
      </div>
    </div>
  );
}
