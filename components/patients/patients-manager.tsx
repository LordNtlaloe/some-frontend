// components/patients/patient-dashboard.tsx
"use client";

import { useState, useEffect } from "react";
import { Patient } from "@/types/patients";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Import child components
import PatientList from "./patients-list";
import PatientOverview from "./patients-overwiew"; // Fixed typo
import PatientVisits from "./patient-visits";
import PatientVitals from "./patient-vitals";
import PatientAlerts from "./patient-alerts";
import PatientMedicalHistory from "./patient-medical-history";
import CreatePatientForm from "./patients-form";

export default function PatientDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Fix: Use separate state for page to avoid dependency issues
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchPatients();
  }, [currentPage, searchTerm]); // Use currentPage instead of pagination.page

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(), // Use currentPage here
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
      });

      const response = await fetch(`/api/patients?${params}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Make sure data has the expected structure
      if (data && data.patients && data.pagination) {
        setPatients(data.patients);
        setPagination(data.pagination);
      } else {
        console.error("Unexpected API response structure:", data);
        // Set default values if API response is unexpected
        setPatients([]);
        setPagination({
          page: currentPage,
          limit: 10,
          total: 0,
          pages: 0,
        });
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
      // Set empty state on error
      setPatients([]);
      setPagination({
        page: currentPage,
        limit: 10,
        total: 0,
        pages: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePatientSelect = async (patient: Patient) => {
    try {
      const response = await fetch(`/api/patients/${patient.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const patientData = await response.json();
      setSelectedPatient(patientData);
    } catch (error) {
      console.error("Error fetching patient details:", error);
    }
  };

  const handleCreatePatient = async (patientData: any) => {
    try {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patientData),
      });

      if (response.ok) {
        setIsCreateDialogOpen(false);
        fetchPatients(); // Refresh the list
      } else {
        console.error("Failed to create patient:", response.status);
      }
    } catch (error) {
      console.error("Error creating patient:", error);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Patient Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage patient records and medical information
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            Add Patient
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient List Sidebar */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Patients</CardTitle>
              <CardDescription>
                Search and select patients to view details
              </CardDescription>
              <div className="relative">
                <Input
                  placeholder="Search patients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                  <svg
                    className="h-4 w-4 text-muted-foreground"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <PatientList
                patients={patients}
                loading={loading}
                selectedPatient={selectedPatient}
                pagination={pagination}
                onPatientSelect={handlePatientSelect}
                onPageChange={handlePageChange} // Use the new handler
              />
            </CardContent>
          </Card>

          {/* Patient Details */}
          <div className="lg:col-span-2">
            {selectedPatient ? (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {getInitials(
                          selectedPatient.firstName,
                          selectedPatient.lastName
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <CardTitle>
                          {selectedPatient.firstName} {selectedPatient.lastName}
                        </CardTitle>
                        {selectedPatient.bloodType && (
                          <Badge variant="secondary">
                            Blood Type: {selectedPatient.bloodType}
                          </Badge>
                        )}
                      </div>
                      <CardDescription>
                        {selectedPatient.gender} • {selectedPatient.age} years •
                        DOB:{" "}
                        {new Date(
                          selectedPatient.dateOfBirth
                        ).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
                      <TabsTrigger
                        value="overview"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Overview
                      </TabsTrigger>
                      <TabsTrigger
                        value="visits"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Visits
                      </TabsTrigger>
                      <TabsTrigger
                        value="vitals"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Vital Signs
                      </TabsTrigger>
                      <TabsTrigger
                        value="alerts"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Health Alerts
                      </TabsTrigger>
                      <TabsTrigger
                        value="history"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Medical History
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="p-6">
                      <PatientOverview patient={selectedPatient} />
                    </TabsContent>

                    <TabsContent value="visits" className="p-6">
                      <PatientVisits visits={selectedPatient.visits || []} />
                    </TabsContent>

                    <TabsContent value="vitals" className="p-6">
                      <PatientVitals
                        vitals={selectedPatient.vitalSigns || []}
                      />
                    </TabsContent>

                    <TabsContent value="alerts" className="p-6">
                      <PatientAlerts
                        alerts={selectedPatient.healthAlerts || []}
                      />
                    </TabsContent>

                    <TabsContent value="history" className="p-6">
                      <PatientMedicalHistory
                        patient={selectedPatient}
                        onUpdate={fetchPatients}
                      />
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="text-muted-foreground mb-4">
                    <svg
                      className="w-16 h-16 mx-auto"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium mb-2">
                    No Patient Selected
                  </h3>
                  <p className="text-muted-foreground">
                    Select a patient from the list to view details
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Create Patient Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Patient</DialogTitle>
              <DialogDescription>
                Add a new patient to the system. Fill in all required
                information.
              </DialogDescription>
            </DialogHeader>
            <CreatePatientForm
              onSubmit={handleCreatePatient}
              onCancel={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
