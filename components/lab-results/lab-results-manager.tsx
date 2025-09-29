// components/LabResultsManager.tsx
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
import {
  FlaskConical,
  List,
  User,
  Plus,
  Loader2,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import { LabResult, LabResultFormData } from "@/types/lab-results";
import LabResultsList from "./lab-results-list";
import LabResultsForm from "./lab-results-form";
import PatientLabResults from "./patient-lab-results";
import LabResultsAnalytics from "./lab-result-analytics";

export default function LabResultsManager() {
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLabResult, setSelectedLabResult] = useState<LabResult | null>(
    null
  );
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("list");

  const fetchLabResults = async () => {
    setLoading(true);
    try {
      // In a real app, you might want to fetch recent lab results
      // For now, we'll rely on the patient-specific views
      setLabResults([]);
    } catch (error) {
      console.error("Error fetching lab results:", error);
      toast.error("Failed to load lab results");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabResults();
  }, []);

  const handleCreateLabResult = async (formData: LabResultFormData) => {
    const promise = fetch("/api/lab-results", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchLabResults();
        setShowForm(false);
        return "Lab result recorded successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to record lab result");
      }
    });

    toast.promise(promise, {
      loading: "Recording lab result...",
      success: (message) => message,
      error: (error) => error.message || "Failed to record lab result",
    });
  };

  const handleUpdateLabResult = async (
    id: string,
    formData: LabResultFormData
  ) => {
    const promise = fetch(`/api/lab-results/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchLabResults();
        setSelectedLabResult(null);
        setShowForm(false);
        return "Lab result updated successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update lab result");
      }
    });

    toast.promise(promise, {
      loading: "Updating lab result...",
      success: (message) => message,
      error: (error) => error.message || "Failed to update lab result",
    });
  };

  const handleDeleteLabResult = async (id: string) => {
    if (!confirm("Are you sure you want to delete this lab result?")) return;

    const promise = fetch(`/api/lab-results/${id}`, {
      method: "DELETE",
    }).then(async (response) => {
      if (response.ok) {
        await fetchLabResults();
        return "Lab result deleted successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete lab result");
      }
    });

    toast.promise(promise, {
      loading: "Deleting lab result...",
      success: (message) => message,
      error: (error) => error.message || "Failed to delete lab result",
    });
  };

  const getStats = () => {
    const today = new Date().toDateString();
    const todayResults = labResults.filter(
      (result) => new Date(result.date).toDateString() === today
    );

    return {
      total: labResults.length,
      today: todayResults.length,
      abnormal: labResults.filter((result) => result.isAbnormal).length,
      categories: [...new Set(labResults.map((result) => result.testCategory))]
        .length,
    };
  };

  const stats = getStats();

  if (loading && labResults.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading lab results...</p>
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
              Laboratory Results
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage and track patient laboratory test results
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Lab Result
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Results
              </CardTitle>
              <FlaskConical className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today&apos;s Results
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.today}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Abnormal Results
              </CardTitle>
              <Badge variant="destructive">ABNORMAL</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.abnormal}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Test Categories
              </CardTitle>
              <Badge variant="secondary">CATEGORIES</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.categories}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Laboratory Results Management</CardTitle>
            <CardDescription>
              View, record, and analyze patient laboratory test results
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
                  All Results
                </TabsTrigger>
                <TabsTrigger
                  value="patients"
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  Patient Results
                </TabsTrigger>
                <TabsTrigger
                  value="analytics"
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <LabResultsList
                  onEdit={(labResult) => {
                    setSelectedLabResult(labResult);
                    setShowForm(true);
                  }}
                  onDelete={handleDeleteLabResult}
                />
              </TabsContent>

              <TabsContent value="patients" className="space-y-4">
                <PatientLabResults
                  onEdit={(labResult) => {
                    setSelectedLabResult(labResult);
                    setShowForm(true);
                  }}
                />
              </TabsContent>

              <TabsContent value="analytics" className="space-y-4">
                <LabResultsAnalytics />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Lab Results Form Dialog */}
        <LabResultsForm
          open={showForm}
          onOpenChange={setShowForm}
          labResult={selectedLabResult}
          onSubmit={
            selectedLabResult
              ? (data) => handleUpdateLabResult(selectedLabResult.id, data)
              : handleCreateLabResult
          }
          onCancel={() => {
            setSelectedLabResult(null);
            setShowForm(false);
          }}
        />
      </div>
    </div>
  );
}
