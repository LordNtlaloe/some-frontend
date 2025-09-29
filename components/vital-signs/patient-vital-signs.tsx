// components/patient-vital-signs.tsx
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
import { MoreHorizontal, Edit, Trash2, User, Calendar } from "lucide-react";
import { VitalSigns, Patient } from "@/types/vital-signs";

interface PatientVitalSignsProps {
  onEdit: (vitalSigns: VitalSigns) => void;
  onDelete?: (id: string) => void;
}

export default function PatientVitalSigns({
  onEdit,
  onDelete,
}: PatientVitalSignsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [patientVitalSigns, setPatientVitalSigns] = useState<VitalSigns[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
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

  // Fetch vital signs for selected patient
  const fetchPatientVitalSigns = async (
    patientId: string,
    page: number = 1
  ) => {
    if (!patientId) {
      setPatientVitalSigns([]);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (dateRange.startDate) params.append("startDate", dateRange.startDate);
      if (dateRange.endDate) params.append("endDate", dateRange.endDate);

      const response = await fetch(
        `/api/vital-signs/patient/${patientId}?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setPatientVitalSigns(data.vitalSigns || data || []);
        setPagination((prev) => ({
          ...prev,
          page,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching patient vital signs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientVitalSigns(selectedPatientId, 1);
    } else {
      setPatientVitalSigns([]);
    }
  }, [selectedPatientId, dateRange]);

  const handlePageChange = (page: number) => {
    if (selectedPatientId) {
      fetchPatientVitalSigns(selectedPatientId, page);
    }
  };

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const getStatusBadge = (vital: VitalSigns) => {
    const alerts = [];

    if (vital.bloodPressureSystolic && vital.bloodPressureSystolic > 140) {
      alerts.push("High BP");
    }
    if (vital.heartRate && (vital.heartRate < 60 || vital.heartRate > 100)) {
      alerts.push("Abnormal HR");
    }
    if (vital.temperature && vital.temperature > 37.5) {
      alerts.push("Fever");
    }
    if (vital.oxygenSaturation && vital.oxygenSaturation < 95) {
      alerts.push("Low SpO₂");
    }

    if (alerts.length > 0) {
      return <Badge variant="destructive">{alerts.join(", ")}</Badge>;
    }

    return <Badge variant="outline">Normal</Badge>;
  };

  const selectedPatient = getSelectedPatient();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Vital Signs History</CardTitle>
        <CardDescription>
          View vital signs history for specific patients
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
                    <SelectValue placeholder="Select a patient to view their vital signs" />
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

          {/* Date Range Filter */}
          {selectedPatient && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <Input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) =>
                    setDateRange((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <Input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) =>
                    setDateRange((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => setDateRange({ startDate: "", endDate: "" })}
                >
                  Clear Dates
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Patient Vital Signs Table */}
        {selectedPatient && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Vital Signs History ({pagination.total} records)
              </h3>
              {patientVitalSigns.length > 0 && (
                <Badge variant="outline">
                  Latest:{" "}
                  {new Date(
                    patientVitalSigns[0].recordedAt
                  ).toLocaleDateString()}
                </Badge>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
              </div>
            ) : patientVitalSigns.length > 0 ? (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Blood Pressure</TableHead>
                        <TableHead>Heart Rate</TableHead>
                        <TableHead>Temperature</TableHead>
                        <TableHead>SpO₂</TableHead>
                        <TableHead>BMI</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {patientVitalSigns.map((vital) => (
                        <TableRow key={vital.id}>
                          <TableCell>
                            <div className="font-medium">
                              {new Date(vital.recordedAt).toLocaleDateString()}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(vital.recordedAt).toLocaleTimeString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            {vital.bloodPressureSystolic &&
                            vital.bloodPressureDiastolic ? (
                              <div className="font-medium">
                                {vital.bloodPressureSystolic}/
                                {vital.bloodPressureDiastolic}
                                <div className="text-sm text-muted-foreground">
                                  mmHg
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {vital.heartRate ? (
                              <div className="font-medium">
                                {vital.heartRate}
                                <div className="text-sm text-muted-foreground">
                                  BPM
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {vital.temperature ? (
                              <div className="font-medium">
                                {vital.temperature}°C
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {vital.oxygenSaturation ? (
                              <div className="font-medium">
                                {vital.oxygenSaturation}%
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {vital.bmi ? (
                              <div className="font-medium">
                                {vital.bmi.toFixed(1)}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>{getStatusBadge(vital)}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEdit(vital)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                {onDelete && (
                                  <DropdownMenuItem
                                    onClick={() => onDelete(vital.id)}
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
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  No Vital Signs Found
                </h3>
                <p className="text-muted-foreground">
                  No vital signs records found for {selectedPatient.firstName}{" "}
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
              Choose a patient from the dropdown to view their vital signs
              history
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
