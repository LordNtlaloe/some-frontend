// components/medications-list.tsx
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
  Pill,
  AlertTriangle,
} from "lucide-react";
import { Medication } from "@/types/medications";

interface MedicationsListProps {
  onEdit: (medication: Medication) => void;
  onDelete: (id: string) => void;
}

export default function MedicationsList({
  onEdit,
  onDelete,
}: MedicationsListProps) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    isActive: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Fetch all medications
  const fetchMedications = async (page: number = 1) => {
    setLoading(true);
    try {
      // This is a placeholder - you'll need to create an API endpoint for fetching all medications
      // For now, we'll simulate with empty data
      setMedications([]);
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
      //   ...(filters.isActive && { isActive: filters.isActive })
      // });
      // const response = await fetch(`/api/medications?${params.toString()}`);
      // const data = await response.json();
      // setMedications(data.medications || []);
      // setPagination(data.pagination);
    } catch (error) {
      console.error("Error fetching medications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedications(1);
  }, [searchTerm, filters]);

  const handlePageChange = (page: number) => {
    fetchMedications(page);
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

  const formatPatientName = (medication: Medication) => {
    if (medication.patient) {
      return `${medication.patient.firstName} ${medication.patient.lastName}`;
    }
    return "Unknown Patient";
  };

  const getStats = () => {
    const activeMedications = medications.filter((m) => {
      const status = getMedicationStatus(m);
      return status.status === "ACTIVE";
    });

    const expiredMedications = medications.filter((m) => {
      const status = getMedicationStatus(m);
      return status.status === "EXPIRED";
    });

    const inactiveMedications = medications.filter((m) => {
      const status = getMedicationStatus(m);
      return status.status === "INACTIVE";
    });

    return {
      total: medications.length,
      active: activeMedications.length,
      expired: expiredMedications.length,
      inactive: inactiveMedications.length,
    };
  };

  const stats = getStats();

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Medications</CardTitle>
        <CardDescription>
          View and manage all medications and prescriptions in the system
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
                  placeholder="Search patients, medication names, or purposes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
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
                onClick={() => {
                  setSearchTerm("");
                  setFilters({ isActive: "" });
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>

          {medications.length > 0 && (
            <div className="flex gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                <span>Active: {stats.active}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span>Expired: {stats.expired}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                <span>Inactive: {stats.inactive}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span>Total: {stats.total}</span>
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
          </div>
        ) : medications.length > 0 ? (
          <>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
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
                  {medications.map((medication) => {
                    const status = getMedicationStatus(medication);
                    return (
                      <TableRow key={medication.id}>
                        <TableCell className="font-medium">
                          {formatPatientName(medication)}
                          {medication.patient?.age && (
                            <div className="text-sm text-muted-foreground">
                              {medication.patient.age}y •{" "}
                              {medication.patient.gender}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Pill className="h-4 w-4 text-blue-600" />
                            {medication.name}
                          </div>
                          {medication.prescribedBy && (
                            <div className="text-sm text-muted-foreground mt-1">
                              By: {medication.prescribedBy}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{medication.dosage}</div>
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
                              <Button variant="ghost" className="h-8 w-8 p-0">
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
                              <DropdownMenuItem
                                onClick={() => onDelete(medication.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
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
            <Pill className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Medications Found</h3>
            <p className="text-muted-foreground">
              {searchTerm || filters.isActive
                ? "No records match your search criteria"
                : "No medications found in the system"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
