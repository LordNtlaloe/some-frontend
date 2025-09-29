// components/patient-medications.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  User,
  Calendar,
  Pill,
  AlertTriangle,
} from "lucide-react";
import { Medication, Patient } from "@/types/medications";

interface PatientMedicationsProps {
  onEdit: (medication: Medication) => void;
  onDelete?: (id: string) => void;
}

export default function PatientMedications({
  onEdit,
  onDelete,
}: PatientMedicationsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [patientMedications, setPatientMedications] = useState<Medication[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    isActive: "",
  });

  // Fetch patients from API
  const fetchPatients = async () => {
    setLoadingPatients(true);
    try {
      const response = await fetch("/api/patients?limit=100");
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || data || []);
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoadingPatients(false);
    }
  };

  // Fetch medications for selected patient
  const fetchPatientMedications = async (
    patientId: string,
    page: number = 1
  ) => {
    if (!patientId) {
      setPatientMedications([]);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (filters.isActive) params.append("isActive", filters.isActive);

      const response = await fetch(
        `/api/medications/patient/${patientId}?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setPatientMedications(data.medications || data || []);
        setPagination((prev) => ({
          ...prev,
          page,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching patient medications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientMedications(selectedPatientId, 1);
    } else {
      setPatientMedications([]);
    }
  }, [selectedPatientId, filters]);

  const handlePageChange = (page: number) => {
    if (selectedPatientId) {
      fetchPatientMedications(selectedPatientId, page);
    }
  };

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const getMedicationStatus = (medication: Medication) => {
    if (!medication.isActive) {
      return {
        status: "INACTIVE",
        variant: "outline" as const,
        color: "text-gray-600",
      };
    }

    if (medication.endDate && new Date(medication.endDate) < new Date()) {
      return {
        status: "EXPIRED",
        variant: "destructive" as const,
        color: "text-red-600",
      };
    }

    return {
      status: "ACTIVE",
      variant: "default" as const,
      color: "text-green-600",
    };
  };

  const getStats = () => {
    const activeMedications = patientMedications.filter((m) => {
      const status = getMedicationStatus(m);
      return status.status === "ACTIVE";
    });

    const expiredMedications = patientMedications.filter((m) => {
      const status = getMedicationStatus(m);
      return status.status === "EXPIRED";
    });

    const inactiveMedications = patientMedications.filter((m) => {
      const status = getMedicationStatus(m);
      return status.status === "INACTIVE";
    });

    return {
      total: patientMedications.length,
      active: activeMedications.length,
      expired: expiredMedications.length,
      inactive: inactiveMedications.length,
    };
  };

  const stats = getStats();
  const selectedPatient = getSelectedPatient();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Medication History</CardTitle>
        <CardDescription>
          View medication history and current prescriptions for specific
          patients
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Patient Selection and Filters */}
        <div className="mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Patient</label>
              <Select
                value={selectedPatientId}
                onValueChange={setSelectedPatientId}
                disabled={loadingPatients}
              >
                <SelectTrigger>
                  {loadingPatients ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
                      Loading patients...
                    </div>
                  ) : (
                    <SelectValue placeholder="Select a patient to view their medications" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.firstName} {patient.lastName}
                      {patient.age &&
                        ` (${patient.age}${
                          patient.gender ? `, ${patient.gender}` : ""
                        })`}
                    </SelectItem>
                  ))}
                  {patients.length === 0 && !loadingPatients && (
                    <SelectItem value="all" disabled>
                      No patients found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedPatient && (
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Patient Information
                </label>
                <div className="p-3 border rounded-md bg-muted/50">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span className="font-medium">
                      {selectedPatient.firstName} {selectedPatient.lastName}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {selectedPatient.age && `${selectedPatient.age} years`}
                    {selectedPatient.gender && ` • ${selectedPatient.gender}`}
                    {selectedPatient.contactInfo &&
                      ` • ${selectedPatient.contactInfo}`}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Filters */}
          {selectedPatient && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Medication Status</label>
                <Select
                  value={filters.isActive}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, isActive: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All medications" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Medications</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => setFilters({ isActive: "" })}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Medication Statistics */}
        {selectedPatient && patientMedications.length > 0 && (
          <div className="mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Medication Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {stats.total}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total Medications
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {stats.active}
                    </div>
                    <div className="text-sm text-muted-foreground">Active</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {stats.expired}
                    </div>
                    <div className="text-sm text-muted-foreground">Expired</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-600">
                      {stats.inactive}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Inactive
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Patient Medications Table */}
        {selectedPatient && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Medication History ({pagination.total} medications)
              </h3>
              {patientMedications.length > 0 && (
                <Badge variant="outline">
                  Latest:{" "}
                  {new Date(
                    patientMedications[0].startDate
                  ).toLocaleDateString()}
                </Badge>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
              </div>
            ) : patientMedications.length > 0 ? (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medication</TableHead>
                        <TableHead>Dosage & Frequency</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead>Purpose</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {patientMedications.map((medication) => {
                        const status = getMedicationStatus(medication);
                        return (
                          <TableRow key={medication.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <Pill className="h-4 w-4 text-blue-600" />
                                {medication.name}
                              </div>
                              {medication.prescribedBy && (
                                <div className="text-sm text-muted-foreground mt-1">
                                  Prescribed by: {medication.prescribedBy}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">
                                {medication.dosage}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {medication.frequency}
                              </div>
                            </TableCell>
                            <TableCell>
                              {medication.route ? (
                                <Badge variant="outline" className="text-xs">
                                  {medication.route}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">
                                  N/A
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">
                                {new Date(
                                  medication.startDate
                                ).toLocaleDateString()}
                              </div>
                            </TableCell>
                            <TableCell>
                              {medication.endDate ? (
                                <div className="font-medium">
                                  {new Date(
                                    medication.endDate
                                  ).toLocaleDateString()}
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-sm">
                                  Ongoing
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="max-w-[150px]">
                              <div className="text-sm text-muted-foreground truncate">
                                {medication.purpose || "Not specified"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Badge variant={status.variant}>
                                  {status.status}
                                </Badge>
                                {status.status === "EXPIRED" && (
                                  <AlertTriangle className="h-3 w-3 text-red-600" />
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => onEdit(medication)}
                                  >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                  </DropdownMenuItem>
                                  {onDelete && (
                                    <DropdownMenuItem
                                      onClick={() => onDelete(medication.id)}
                                      className="text-destructive"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => handlePageChange(pagination.page - 1)}
                          className={
                            pagination.page <= 1
                              ? "pointer-events-none opacity-50"
                              : "cursor-pointer"
                          }
                        />
                      </PaginationItem>

                      {Array.from(
                        { length: Math.min(5, pagination.pages) },
                        (_, i) => {
                          const page = i + 1;
                          return (
                            <PaginationItem key={page}>
                              <PaginationLink
                                onClick={() => handlePageChange(page)}
                                isActive={page === pagination.page}
                                className="cursor-pointer"
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }
                      )}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => handlePageChange(pagination.page + 1)}
                          className={
                            pagination.page >= pagination.pages
                              ? "pointer-events-none opacity-50"
                              : "cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </>
            ) : (
              <div className="text-center py-8 border rounded-lg">
                <Pill className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  No Medications Found
                </h3>
                <p className="text-muted-foreground">
                  No medications found for {selectedPatient.firstName}{" "}
                  {selectedPatient.lastName}
                </p>
              </div>
            )}
          </div>
        )}

        {!selectedPatient && (
          <div className="text-center py-12 border rounded-lg">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Select a Patient</h3>
            <p className="text-muted-foreground mb-4">
              Choose a patient from the dropdown to view their medication
              history
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
