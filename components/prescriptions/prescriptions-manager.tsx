"use client";

import { useState, useEffect } from "react";
import { Calendar, Plus, Search, Filter, Pill } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PrescriptionList } from "./prescriptions-list";
import { PrescriptionCalendar } from "./prescriptions-calendar";
import { PrescriptionForm } from "./prescriptions-form";

interface Patient {
  firstName: string;
  lastName: string;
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

export interface Prescription {
  id: string;
  visitId: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  prescribedBy?: string;
  isDispensed: boolean;
  createdAt: string;
  updatedAt: string;
  visit?: Visit & {
    patient: Patient;
    assignedStaff?: AssignedStaff;
  };
}

export interface PrescriptionFormData {
  visitId: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  prescribedBy?: string;
  isDispensed?: boolean;
}

export default function PrescriptionManager() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDispensed, setFilterDispensed] = useState<
    "all" | "dispensed" | "pending"
  >("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch prescriptions on component mount
  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/prescriptions");

      if (!response.ok) {
        throw new Error(`Failed to fetch prescriptions: ${response.status}`);
      }

      const data = await response.json();

      // Handle different possible response formats
      let prescriptionsArray: Prescription[] = [];

      if (Array.isArray(data)) {
        prescriptionsArray = data;
      } else if (Array.isArray(data.prescriptions)) {
        prescriptionsArray = data.prescriptions;
      } else if (Array.isArray(data.data)) {
        prescriptionsArray = data.data;
      } else {
        console.warn("Unexpected API response format:", data);
        prescriptionsArray = [];
      }

      setPrescriptions(prescriptionsArray);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      setError(
        error instanceof Error ? error.message : "Failed to fetch prescriptions"
      );
      setPrescriptions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchVisitPrescriptions = async (visitId: string) => {
    try {
      const response = await fetch(`/api/prescriptions/visit/${visitId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching visit prescriptions:", error);
      return [];
    }
  };

  const createPrescription = async (formData: PrescriptionFormData) => {
    try {
      const response = await fetch("/api/prescriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newPrescription = await response.json();
        setPrescriptions((prev) => [...prev, newPrescription]);
        return newPrescription;
      } else {
        throw new Error("Failed to create prescription");
      }
    } catch (error) {
      console.error("Error creating prescription:", error);
      throw error;
    }
  };

  const updatePrescription = async (
    id: string,
    formData: Partial<PrescriptionFormData>
  ) => {
    try {
      const response = await fetch(`/api/prescriptions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedPrescription = await response.json();
        setPrescriptions((prev) =>
          prev.map((p) => (p.id === id ? updatedPrescription : p))
        );
        return updatedPrescription;
      } else {
        throw new Error("Failed to update prescription");
      }
    } catch (error) {
      console.error("Error updating prescription:", error);
      throw error;
    }
  };

  const deletePrescription = async (id: string) => {
    try {
      const response = await fetch(`/api/prescriptions/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setPrescriptions((prev) => prev.filter((p) => p.id !== id));
      } else {
        throw new Error("Failed to delete prescription");
      }
    } catch (error) {
      console.error("Error deleting prescription:", error);
      throw error;
    }
  };

  const markAsDispensed = async (id: string) => {
    try {
      const response = await fetch(`/api/prescriptions/${id}/dispense`, {
        method: "PATCH",
      });

      if (response.ok) {
        const updatedPrescription = await response.json();
        setPrescriptions((prev) =>
          prev.map((p) => (p.id === id ? updatedPrescription : p))
        );
      } else {
        throw new Error("Failed to mark prescription as dispensed");
      }
    } catch (error) {
      console.error("Error marking as dispensed:", error);
      throw error;
    }
  };

  // Filter prescriptions based on search and filter criteria
  const filteredPrescriptions = prescriptions.filter((prescription) => {
    const matchesSearch =
      prescription.medication
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      prescription.visit?.patient.firstName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      prescription.visit?.patient.lastName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterDispensed === "all" ||
      (filterDispensed === "dispensed" && prescription.isDispensed) ||
      (filterDispensed === "pending" && !prescription.isDispensed);

    return matchesSearch && matchesFilter;
  });

  // Safe calculations for badge counts
  const totalPrescriptions = prescriptions.length;
  const pendingPrescriptions = prescriptions.filter(
    (p) => !p.isDispensed
  ).length;

  if (loading && prescriptions.length === 0) {
    return (
      <div className="min-h-screen bg-muted/40 p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-r-transparent" />
          <p className="text-muted-foreground">Loading prescriptions...</p>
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
              Prescription Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage patient prescriptions and medication orders
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {totalPrescriptions} total
            </Badge>
            <Badge variant="secondary" className="text-sm">
              {pendingPrescriptions} pending
            </Badge>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-destructive">
                <Filter className="h-4 w-4" />
                <p className="text-sm">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchPrescriptions}
                className="mt-2"
              >
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Prescriptions</CardTitle>
                <CardDescription>
                  View and manage all prescriptions in the system
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="list" className="w-full">
              <div className="px-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="list" className="flex items-center gap-2">
                    <Pill className="w-4 h-4" />
                    List View
                  </TabsTrigger>
                  <TabsTrigger
                    value="calendar"
                    className="flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Calendar
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    New Prescription
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="list" className="p-6 space-y-4">
                <PrescriptionList
                  prescriptions={filteredPrescriptions}
                  loading={loading}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  filterDispensed={filterDispensed}
                  setFilterDispensed={setFilterDispensed}
                  onUpdate={updatePrescription}
                  onDelete={deletePrescription}
                  onMarkDispensed={markAsDispensed}
                />
              </TabsContent>

              <TabsContent value="calendar" className="p-6 space-y-4">
                <PrescriptionCalendar
                  prescriptions={prescriptions}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                />
              </TabsContent>

              <TabsContent value="create" className="p-6 space-y-4">
                <PrescriptionForm
                  onSubmit={createPrescription}
                  onCancel={() => {}} // No cancel action needed in tabs
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
