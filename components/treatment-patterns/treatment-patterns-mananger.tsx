// components/TreatmentPatternsManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Brain,
  Plus,
  Search,
  Filter,
  User,
  Target,
  Activity,
  AlertCircle,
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
import { TreatmentPatternsList } from "./treatment-patterns-list";
import { PatternAnalysis } from "./pattern-analysis";
import { TreatmentPatternForm } from "./treatment-patterns-form";
import { PatientPatternsOverview } from "./patient-patterns-overview";

interface Patient {
  firstName: string;
  lastName: string;
  age?: number;
  gender?: string;
}

export interface TreatmentPattern {
  id: string;
  patientId: string;
  patternType: string;
  description: string;
  frequency?: string;
  confidence: number;
  isActive: boolean;
  detectedAt: string;
  patient?: Patient;
}

export interface TreatmentPatternFormData {
  patientId: string;
  patternType: string;
  description: string;
  frequency?: string;
  confidence: number;
  isActive?: boolean;
}

// Empty state component
const EmptyState = ({
  title,
  description,
  icon: Icon = Brain,
  action,
}: {
  title: string;
  description: string;
  icon?: React.ComponentType<any>;
  action?: React.ReactNode;
}) => (
  <div className="text-center py-12">
    <Icon className="mx-auto h-12 w-12 text-muted-foreground/60" />
    <h3 className="mt-4 text-lg font-semibold">{title}</h3>
    <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
      {description}
    </p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

// Loading component
const LoadingState = () => (
  <div className="text-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
    <p className="mt-4 text-sm text-muted-foreground">Loading patterns...</p>
  </div>
);

export default function TreatmentPatternsManager() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "patterns" | "analysis" | "create"
  >("overview");
  const [patterns, setPatterns] = useState<TreatmentPattern[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPatterns();
  }, []);

  const fetchPatterns = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/treatment-patterns");
      if (!response.ok) {
        throw new Error(`Failed to fetch patterns: ${response.status}`);
      }
      const data = await response.json();
      setPatterns(data.treatmentPatterns || data || []);
    } catch (error) {
      console.error("Error fetching treatment patterns:", error);
      setError(
        error instanceof Error ? error.message : "Failed to load patterns"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientPatterns = async (patientId: string) => {
    try {
      const response = await fetch(
        `/api/treatment-patterns/patient/${patientId}`
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch patient patterns: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching patient patterns:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load patient patterns"
      );
      return [];
    }
  };

  const createTreatmentPattern = async (formData: TreatmentPatternFormData) => {
    setError(null);
    try {
      const response = await fetch("/api/treatment-patterns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to create pattern: ${response.status}`);
      }

      const newPattern = await response.json();
      setPatterns((prev) => [...prev, newPattern]);
      setActiveTab("patterns"); // Switch to patterns tab after creation
      return newPattern;
    } catch (error) {
      console.error("Error creating treatment pattern:", error);
      setError(
        error instanceof Error ? error.message : "Failed to create pattern"
      );
      throw error; // Re-throw to let form handle it
    }
  };

  const updateTreatmentPattern = async (
    id: string,
    formData: Partial<TreatmentPatternFormData>
  ) => {
    setError(null);
    try {
      const response = await fetch(`/api/treatment-patterns/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to update pattern: ${response.status}`);
      }

      const updatedPattern = await response.json();
      setPatterns((prev) =>
        prev.map((p) => (p.id === id ? updatedPattern : p))
      );
      return updatedPattern;
    } catch (error) {
      console.error("Error updating treatment pattern:", error);
      setError(
        error instanceof Error ? error.message : "Failed to update pattern"
      );
      throw error;
    }
  };

  const deleteTreatmentPattern = async (id: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/treatment-patterns/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Failed to delete pattern: ${response.status}`);
      }

      setPatterns((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Error deleting treatment pattern:", error);
      setError(
        error instanceof Error ? error.message : "Failed to delete pattern"
      );
      throw error;
    }
  };

  const getPatternStats = () => {
    const total = patterns.length;
    const active = patterns.filter((p) => p.isActive).length;
    const highConfidence = patterns.filter((p) => p.confidence >= 80).length;
    const uniquePatients = new Set(patterns.map((p) => p.patientId)).size;

    return { total, active, highConfidence, uniquePatients };
  };

  const stats = getPatternStats();
  const hasPatterns = patterns.length > 0;

  // Error state component
  if (error && !loading) {
    return (
      <div className="min-h-screen bg-muted/40 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
            <h3 className="mt-4 text-lg font-semibold">
              Error Loading Patterns
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <Button onClick={fetchPatterns} className="mt-4">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Treatment Patterns Analysis
            </h1>
            <p className="text-muted-foreground mt-2">
              AI-powered detection and analysis of treatment patterns across
              patients
            </p>
          </div>
          {hasPatterns && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-sm">
                {stats.total} patterns
              </Badge>
              <Badge
                variant="default"
                className="text-sm bg-green-50 text-green-700 border-green-200"
              >
                {stats.active} active
              </Badge>
              <Badge variant="outline" className="text-sm">
                {stats.highConfidence} high confidence
              </Badge>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-sm font-medium text-destructive">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setError(null)}
                className="ml-auto"
              >
                Dismiss
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Treatment Patterns</CardTitle>
                <CardDescription>
                  Discover and analyze patterns in patient treatments and
                  outcomes
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as any)}
              className="w-full"
            >
              <div className="px-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger
                    value="overview"
                    className="flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="patterns"
                    className="flex items-center gap-2"
                  >
                    <Brain className="w-4 h-4" />
                    All Patterns
                  </TabsTrigger>
                  <TabsTrigger
                    value="analysis"
                    className="flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4" />
                    Analysis
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    New Pattern
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview" className="p-6 space-y-4">
                {loading ? (
                  <LoadingState />
                ) : !hasPatterns ? (
                  <EmptyState
                    title="No patterns found"
                    description="Start by creating your first treatment pattern to see overview analytics."
                    icon={User}
                    action={
                      <Button onClick={() => setActiveTab("create")}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Pattern
                      </Button>
                    }
                  />
                ) : (
                  <PatientPatternsOverview
                    patterns={patterns}
                    loading={loading}
                    onPatientSelect={setSelectedPatientId}
                  />
                )}
              </TabsContent>

              <TabsContent value="patterns" className="p-6 space-y-4">
                {loading ? (
                  <LoadingState />
                ) : !hasPatterns ? (
                  <EmptyState
                    title="No treatment patterns"
                    description="Get started by creating your first treatment pattern to track patient insights."
                    icon={Brain}
                    action={
                      <Button onClick={() => setActiveTab("create")}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Pattern
                      </Button>
                    }
                  />
                ) : (
                  <TreatmentPatternsList
                    patterns={patterns}
                    loading={loading}
                    onUpdate={updateTreatmentPattern}
                    onDelete={deleteTreatmentPattern}
                  />
                )}
              </TabsContent>

              <TabsContent value="analysis" className="p-6 space-y-4">
                {loading ? (
                  <LoadingState />
                ) : !hasPatterns ? (
                  <EmptyState
                    title="No data for analysis"
                    description="Create some treatment patterns first to enable pattern analysis and insights."
                    icon={Activity}
                    action={
                      <Button onClick={() => setActiveTab("create")}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Pattern
                      </Button>
                    }
                  />
                ) : (
                  <PatternAnalysis patterns={patterns} />
                )}
              </TabsContent>

              <TabsContent value="create" className="p-6 space-y-4">
                <TreatmentPatternForm
                  onSubmit={createTreatmentPattern}
                  onSuccess={() => {
                    setError(null);
                    fetchPatterns(); // Refresh the data
                  }}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
