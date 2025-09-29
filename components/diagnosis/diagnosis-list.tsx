// components/diagnoses-list.tsx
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
  Search,
  Stethoscope,
} from "lucide-react";
import { Diagnosis } from "@/types/diagnosis";

interface DiagnosesListProps {
  onEdit: (diagnosis: Diagnosis) => void;
  onDelete: (id: string) => void;
}

export default function DiagnosesList({
  onEdit,
  onDelete,
}: DiagnosesListProps) {
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    isChronic: "",
    isActive: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Fetch all diagnoses
  const fetchDiagnoses = async (page: number = 1) => {
    setLoading(true);
    try {
      // This is a placeholder - you'll need to create an API endpoint for fetching all diagnoses
      // For now, we'll simulate with empty data
      setDiagnoses([]);
      setPagination({
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
      });

      // In a real implementation:
      // const params = new URLSearchParams({
      //   page: page.toString(),
      //   limit: pagination.limit.toString(),
      //   search: searchTerm,
      //   ...(filters.isChronic && { isChronic: filters.isChronic }),
      //   ...(filters.isActive && { isActive: filters.isActive })
      // });
      // const response = await fetch(`/api/diagnoses?${params.toString()}`);
      // const data = await response.json();
      // setDiagnoses(data.diagnoses || []);
      // setPagination(data.pagination);
    } catch (error) {
      console.error("Error fetching diagnoses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnoses(1);
  }, [searchTerm, filters]);

  const handlePageChange = (page: number) => {
    fetchDiagnoses(page);
  };

  const formatPatientName = (diagnosis: Diagnosis) => {
    if (diagnosis.patient) {
      return `${diagnosis.patient.firstName} ${diagnosis.patient.lastName}`;
    }
    return "Unknown Patient";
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Medical Diagnoses</CardTitle>
        <CardDescription>
          View and manage all medical diagnoses in the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patients, diagnosis names, or descriptions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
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
          </div>

          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setFilters({ isChronic: "", isActive: "" });
              }}
            >
              Clear Filters
            </Button>

            {diagnoses.length > 0 && (
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>Total: {stats.total}</span>
                <span>Active: {stats.active}</span>
                <span>Chronic: {stats.chronic}</span>
                <span>Resolved: {stats.resolved}</span>
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
          </div>
        ) : diagnoses.length > 0 ? (
          <>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Diagnosis</TableHead>
                    <TableHead>ICD-10 Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {diagnoses.map((diagnosis) => (
                    <TableRow key={diagnosis.id}>
                      <TableCell className="font-medium">
                        {formatPatientName(diagnosis)}
                        {diagnosis.patient?.age && (
                          <div className="text-sm text-muted-foreground">
                            {diagnosis.patient.age}y •{" "}
                            {diagnosis.patient.gender}
                          </div>
                        )}
                      </TableCell>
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
                            <DropdownMenuItem onClick={() => onEdit(diagnosis)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onDelete(diagnosis.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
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
              <Pagination className="mt-4">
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
              {searchTerm || filters.isChronic || filters.isActive
                ? "No records match your search criteria"
                : "No medical diagnoses found in the system"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
