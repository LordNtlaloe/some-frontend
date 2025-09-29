// components/patient-diagnoses.tsx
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
  Stethoscope,
} from "lucide-react";
import { Diagnosis, Patient } from "@/types/diagnosis";

interface PatientDiagnosesProps {
  onEdit: (diagnosis: Diagnosis) => void;
  onDelete?: (id: string) => void;
}

export default function PatientDiagnoses({
  onEdit,
  onDelete,
}: PatientDiagnosesProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [patientDiagnoses, setPatientDiagnoses] = useState<Diagnosis[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    isChronic: "",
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

  // Fetch diagnoses for selected patient
  const fetchPatientDiagnoses = async (patientId: string, page: number = 1) => {
    if (!patientId) {
      setPatientDiagnoses([]);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (filters.isChronic) params.append("isChronic", filters.isChronic);
      if (filters.isActive) params.append("isActive", filters.isActive);

      const response = await fetch(
        `/api/diagnoses/patient/${patientId}?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setPatientDiagnoses(data.diagnoses || data || []);
        setPagination((prev) => ({
          ...prev,
          page,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching patient diagnoses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientDiagnoses(selectedPatientId, 1);
    } else {
      setPatientDiagnoses([]);
    }
  }, [selectedPatientId, filters]);

  const handlePageChange = (page: number) => {
    if (selectedPatientId) {
      fetchPatientDiagnoses(selectedPatientId, page);
    }
  };

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const getStats = () => {
    const activeDiagnoses = patientDiagnoses.filter((d) => d.isActive);
    const chronicDiagnoses = patientDiagnoses.filter((d) => d.isChronic);
    const resolvedDiagnoses = patientDiagnoses.filter((d) => !d.isActive);

    return {
      total: patientDiagnoses.length,
      active: activeDiagnoses.length,
      chronic: chronicDiagnoses.length,
      resolved: resolvedDiagnoses.length,
    };
  };

  const stats = getStats();
  const selectedPatient = getSelectedPatient();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Diagnosis History</CardTitle>
        <CardDescription>
          View medical diagnosis history for specific patients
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
                    <SelectValue placeholder="Select a patient to view their diagnoses" />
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Chronic Status</label>
                <Select
                  value={filters.isChronic}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, isChronic: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All conditions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Conditions</SelectItem>
                    <SelectItem value="true">Chronic</SelectItem>
                    <SelectItem value="false">Acute</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Active Status</label>
                <Select
                  value={filters.isActive}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, isActive: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => setFilters({ isChronic: "", isActive: "" })}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Diagnosis Statistics */}
        {selectedPatient && patientDiagnoses.length > 0 && (
          <div className="mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Diagnosis Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {stats.total}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total Diagnoses
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {stats.active}
                    </div>
                    <div className="text-sm text-muted-foreground">Active</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {stats.chronic}
                    </div>
                    <div className="text-sm text-muted-foreground">Chronic</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {stats.resolved}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Resolved
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Patient Diagnoses Table */}
        {selectedPatient && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Diagnosis History ({pagination.total} diagnoses)
              </h3>
              {patientDiagnoses.length > 0 && (
                <Badge variant="outline">
                  Latest:{" "}
                  {new Date(patientDiagnoses[0].date).toLocaleDateString()}
                </Badge>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
              </div>
            ) : patientDiagnoses.length > 0 ? (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Diagnosis</TableHead>
                        <TableHead>ICD-10 Code</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {patientDiagnoses.map((diagnosis) => (
                        <TableRow key={diagnosis.id}>
                          <TableCell>
                            <div className="font-medium">
                              {new Date(diagnosis.date).toLocaleDateString()}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(diagnosis.date).toLocaleTimeString()}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {diagnosis.name}
                          </TableCell>
                          <TableCell>
                            {diagnosis.icd10Code ? (
                              <Badge
                                variant="outline"
                                className="font-mono text-xs"
                              >
                                {diagnosis.icd10Code}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-sm">
                                N/A
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <div className="text-sm text-muted-foreground truncate">
                              {diagnosis.description || "No description"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              <Badge
                                variant={
                                  diagnosis.isActive ? "destructive" : "default"
                                }
                              >
                                {diagnosis.isActive ? "ACTIVE" : "RESOLVED"}
                              </Badge>
                              {diagnosis.isChronic && (
                                <Badge variant="secondary">CHRONIC</Badge>
                              )}
                              {diagnosis.resolvedAt && (
                                <Badge variant="outline" className="text-xs">
                                  Resolved:{" "}
                                  {new Date(
                                    diagnosis.resolvedAt
                                  ).toLocaleDateString()}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => onEdit(diagnosis)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                {onDelete && (
                                  <DropdownMenuItem
                                    onClick={() => onDelete(diagnosis.id)}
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
                      ))}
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
                <Stethoscope className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Diagnoses Found</h3>
                <p className="text-muted-foreground">
                  No medical diagnoses found for {selectedPatient.firstName}{" "}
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
              Choose a patient from the dropdown to view their medical diagnosis
              history
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
