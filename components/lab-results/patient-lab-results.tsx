// components/patient-lab-results.tsx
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
  FlaskConical,
} from "lucide-react";
import { LabResult, Patient, LabStats } from "@/types/lab-results";

interface PatientLabResultsProps {
  onEdit: (labResult: LabResult) => void;
  onDelete?: (id: string) => void;
}

const COMMON_TEST_CATEGORIES = [
  "HEMATOLOGY",
  "BIOCHEMISTRY",
  "MICROBIOLOGY",
  "IMMUNOLOGY",
  "ENDOCRINOLOGY",
  "TOXICOLOGY",
  "URINALYSIS",
  "MOLECULAR_DIAGNOSTICS",
  "COAGULATION",
  "SEROLOGY",
];

export default function PatientLabResults({
  onEdit,
  onDelete,
}: PatientLabResultsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [patientLabResults, setPatientLabResults] = useState<LabResult[]>([]);
  const [labStats, setLabStats] = useState<LabStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    testCategory: "",
    isAbnormal: "",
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

  // Fetch lab results for selected patient
  const fetchPatientLabResults = async (
    patientId: string,
    page: number = 1
  ) => {
    if (!patientId) {
      setPatientLabResults([]);
      setLabStats(null);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (filters.testCategory)
        params.append("testCategory", filters.testCategory);
      if (filters.isAbnormal) params.append("isAbnormal", filters.isAbnormal);

      const response = await fetch(
        `/api/lab-results/patient/${patientId}?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setPatientLabResults(data.labResults || data || []);
        setPagination((prev) => ({
          ...prev,
          page,
          total: data.pagination?.total || 0,
          pages: data.pagination?.pages || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching patient lab results:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch lab statistics for selected patient
  const fetchLabStats = async (patientId: string) => {
    try {
      const response = await fetch(`/api/lab-results/stats/${patientId}`);
      if (response.ok) {
        const data = await response.json();
        setLabStats(data);
      }
    } catch (error) {
      console.error("Error fetching lab stats:", error);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientLabResults(selectedPatientId, 1);
      fetchLabStats(selectedPatientId);
    } else {
      setPatientLabResults([]);
      setLabStats(null);
    }
  }, [selectedPatientId, filters]);

  const handlePageChange = (page: number) => {
    if (selectedPatientId) {
      fetchPatientLabResults(selectedPatientId, page);
    }
  };

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const selectedPatient = getSelectedPatient();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Lab Results History</CardTitle>
        <CardDescription>
          View laboratory test results history for specific patients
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
                    <SelectValue placeholder="Select a patient to view their lab results" />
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
                <label className="text-sm font-medium">Test Category</label>
                <Select
                  value={filters.testCategory}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, testCategory: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {COMMON_TEST_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Result Status</label>
                <Select
                  value={filters.isAbnormal}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, isAbnormal: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All results" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Results</SelectItem>
                    <SelectItem value="false">Normal</SelectItem>
                    <SelectItem value="true">Abnormal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    setFilters({ testCategory: "", isAbnormal: "" })
                  }
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Lab Statistics */}
        {selectedPatient && labStats && (
          <div className="mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Lab Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {labStats.totalTests}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total Tests
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {labStats.abnormalCount}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Abnormal Results
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {labStats.categories.length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Test Categories
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {labStats.totalTests > 0
                        ? Math.round(
                            ((labStats.totalTests - labStats.abnormalCount) /
                              labStats.totalTests) *
                              100
                          )
                        : 0}
                      %
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Normal Results
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Patient Lab Results Table */}
        {selectedPatient && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Lab Results History ({pagination.total} results)
              </h3>
              {patientLabResults.length > 0 && (
                <Badge variant="outline">
                  Latest:{" "}
                  {new Date(patientLabResults[0].date).toLocaleDateString()}
                </Badge>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
              </div>
            ) : patientLabResults.length > 0 ? (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Test Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Result</TableHead>
                        <TableHead>Normal Range</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {patientLabResults.map((result) => (
                        <TableRow key={result.id}>
                          <TableCell>
                            <div className="font-medium">
                              {new Date(result.date).toLocaleDateString()}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(result.date).toLocaleTimeString()}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {result.testName}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {result.testCategory.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {result.resultValue}{" "}
                              {result.units && (
                                <span className="text-muted-foreground">
                                  {result.units}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {result.normalRange ? (
                              <div className="text-sm text-muted-foreground">
                                {result.normalRange} {result.units}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">N/A</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                result.isAbnormal ? "destructive" : "default"
                              }
                            >
                              {result.isAbnormal ? "ABNORMAL" : "NORMAL"}
                            </Badge>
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
                                  onClick={() => onEdit(result)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                {onDelete && (
                                  <DropdownMenuItem
                                    onClick={() => onDelete(result.id)}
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
                <FlaskConical className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  No Lab Results Found
                </h3>
                <p className="text-muted-foreground">
                  No laboratory results found for {selectedPatient.firstName}{" "}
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
              Choose a patient from the dropdown to view their laboratory
              results history
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
