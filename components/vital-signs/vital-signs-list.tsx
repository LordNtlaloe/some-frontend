// components/vital-signs-list.tsx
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
import { MoreHorizontal, Edit, Trash2, Search } from "lucide-react";
import { VitalSigns } from "@/types/vital-signs";

interface VitalSignsListProps {
  onEdit: (vitalSigns: VitalSigns) => void;
  onDelete: (id: string) => void;
}

export default function VitalSignsList({
  onEdit,
  onDelete,
}: VitalSignsListProps) {
  const [vitalSigns, setVitalSigns] = useState<VitalSigns[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Fetch all vital signs (you might want to implement this API endpoint)
  const fetchVitalSigns = async (page: number = 1) => {
    setLoading(true);
    try {
      // This is a placeholder - you'll need to create an API endpoint for fetching all vital signs
      // For now, we'll simulate with empty data
      setVitalSigns([]);
      setPagination({
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
      });

      // In a real implementation:
      // const response = await fetch(`/api/vital-signs?page=${page}&limit=${pagination.limit}&search=${searchTerm}`);
      // const data = await response.json();
      // setVitalSigns(data.vitalSigns || []);
      // setPagination(data.pagination);
    } catch (error) {
      console.error("Error fetching vital signs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVitalSigns(1);
  }, [searchTerm]);

  const handlePageChange = (page: number) => {
    fetchVitalSigns(page);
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

  const formatPatientName = (vital: VitalSigns) => {
    if (vital.patient) {
      return `${vital.patient.firstName} ${vital.patient.lastName}`;
    }
    return "Unknown Patient";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Vital Signs Records</CardTitle>
        <CardDescription>
          View and manage all vital signs records in the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search patients or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
          </div>
        ) : vitalSigns.length > 0 ? (
          <>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Blood Pressure</TableHead>
                    <TableHead>Heart Rate</TableHead>
                    <TableHead>Temperature</TableHead>
                    <TableHead>SpO₂</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vitalSigns.map((vital) => (
                    <TableRow key={vital.id}>
                      <TableCell className="font-medium">
                        {formatPatientName(vital)}
                        {vital.patient?.age && (
                          <div className="text-sm text-muted-foreground">
                            {vital.patient.age}y • {vital.patient.gender}
                          </div>
                        )}
                      </TableCell>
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
                            <DropdownMenuItem
                              onClick={() => onDelete(vital.id)}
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
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Vital Signs Found</h3>
            <p className="text-muted-foreground">
              {searchTerm
                ? "No records match your search criteria"
                : "No vital signs records found in the system"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
