// components/TreatmentManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Plus,
  Search,
  Filter,
  Stethoscope,
  Brain,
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
import { TreatmentList } from "./treatment-list";
import { TreatmentCalendar } from "./treatment-calendar";
import { TreatmentForm } from "./treatment-form";
import { TreatmentPatterns } from "./treatment-patterns";

interface Patient {
  firstName: string;
  lastName: string;
  age?: number;
  gender?: string;
}

interface AssignedStaff {
  firstName: string;
  lastName: string;
}

interface Visit {
  id: string;
  patient: Patient;
  assignedStaff?: AssignedStaff;
  visitDate?: string;
}

export interface Treatment {
  id: string;
  visitId: string;
  name: string;
  description?: string;
  duration?: string;
  instructions?: string;
  createdAt: string;
  updatedAt: string;
  visit?: Visit & {
    patient: Patient;
    assignedStaff?: AssignedStaff;
  };
}

export interface TreatmentFormData {
  visitId: string;
  name: string;
  description?: string;
  duration?: string;
  instructions?: string;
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

export default function TreatmentManager() {
  const [activeTab, setActiveTab] = useState<
    "treatments" | "calendar" | "create" | "patterns"
  >("treatments");
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [treatmentPatterns, setTreatmentPatterns] = useState<
    TreatmentPattern[]
  >([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch treatments on component mount
  useEffect(() => {
    fetchTreatments();
    fetchTreatmentPatterns();
  }, []);

  const fetchTreatments = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/treatments");
      const data = await response.json();
      setTreatments(data);
    } catch (error) {
      console.error("Error fetching treatments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTreatmentPatterns = async () => {
    try {
      const response = await fetch("/api/treatment-patterns");
      const data = await response.json();
      setTreatmentPatterns(data.treatmentPatterns || data);
    } catch (error) {
      console.error("Error fetching treatment patterns:", error);
    }
  };

  const fetchVisitTreatments = async (visitId: string) => {
    try {
      const response = await fetch(`/api/treatments/visit/${visitId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching visit treatments:", error);
    }
  };

  const createTreatment = async (formData: TreatmentFormData) => {
    try {
      const response = await fetch("/api/treatments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newTreatment = await response.json();
        setTreatments((prev) => [...prev, newTreatment]);
        return newTreatment;
      }
    } catch (error) {
      console.error("Error creating treatment:", error);
    }
  };

  const updateTreatment = async (
    id: string,
    formData: Partial<TreatmentFormData>
  ) => {
    try {
      const response = await fetch(`/api/treatments/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedTreatment = await response.json();
        setTreatments((prev) =>
          prev.map((t) => (t.id === id ? updatedTreatment : t))
        );
        return updatedTreatment;
      }
    } catch (error) {
      console.error("Error updating treatment:", error);
    }
  };

  const deleteTreatment = async (id: string) => {
    try {
      const response = await fetch(`/api/treatments/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setTreatments((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (error) {
      console.error("Error deleting treatment:", error);
    }
  };

  const createTreatmentPattern = async (formData: TreatmentPatternFormData) => {
    try {
      const response = await fetch("/api/treatment-patterns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newPattern = await response.json();
        setTreatmentPatterns((prev) => [...prev, newPattern]);
        return newPattern;
      }
    } catch (error) {
      console.error("Error creating treatment pattern:", error);
    }
  };

  const updateTreatmentPattern = async (
    id: string,
    formData: Partial<TreatmentPatternFormData>
  ) => {
    try {
      const response = await fetch(`/api/treatment-patterns/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedPattern = await response.json();
        setTreatmentPatterns((prev) =>
          prev.map((p) => (p.id === id ? updatedPattern : p))
        );
        return updatedPattern;
      }
    } catch (error) {
      console.error("Error updating treatment pattern:", error);
    }
  };

  const deleteTreatmentPattern = async (id: string) => {
    try {
      const response = await fetch(`/api/treatment-patterns/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setTreatmentPatterns((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (error) {
      console.error("Error deleting treatment pattern:", error);
    }
  };

  // Filter treatments based on search criteria
  const filteredTreatments = treatments.filter((treatment) => {
    return (
      treatment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      treatment.visit?.patient.firstName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      treatment.visit?.patient.lastName
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Treatment Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage patient treatments and identify treatment patterns
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {treatments.length} treatments
            </Badge>
            <Badge variant="secondary" className="text-sm">
              {treatmentPatterns.length} patterns
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Treatments & Patterns</CardTitle>
                <CardDescription>
                  Manage treatments and analyze treatment patterns across
                  patients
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
                    value="treatments"
                    className="flex items-center gap-2"
                  >
                    <Stethoscope className="w-4 h-4" />
                    Treatments
                  </TabsTrigger>
                  <TabsTrigger
                    value="calendar"
                    className="flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Calendar
                  </TabsTrigger>
                  <TabsTrigger
                    value="patterns"
                    className="flex items-center gap-2"
                  >
                    <Brain className="w-4 h-4" />
                    Patterns
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    New Treatment
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="treatments" className="p-6 space-y-4">
                <TreatmentList
                  treatments={filteredTreatments}
                  loading={loading}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  onUpdate={updateTreatment}
                  onDelete={deleteTreatment}
                />
              </TabsContent>

              <TabsContent value="calendar" className="p-6 space-y-4">
                <TreatmentCalendar
                  treatments={treatments}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                />
              </TabsContent>

              <TabsContent value="patterns" className="p-6 space-y-4">
                <TreatmentPatterns
                  patterns={treatmentPatterns}
                  onCreate={createTreatmentPattern}
                  onUpdate={updateTreatmentPattern}
                  onDelete={deleteTreatmentPattern}
                />
              </TabsContent>

              <TabsContent value="create" className="p-6 space-y-4">
                <TreatmentForm onSubmit={createTreatment} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
