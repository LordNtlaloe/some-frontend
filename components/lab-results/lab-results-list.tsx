// components/lab-results-list.tsx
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
  FlaskConical,
} from "lucide-react";
import { LabResult } from "@/types/lab-results";

interface LabResultsListProps {
  onEdit: (labResult: LabResult) => void;
  onDelete: (id: string) => void;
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

export default function LabResultsList({
  onEdit,
  onDelete,
}: LabResultsListProps) {
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    testCategory: "",
    isAbnormal: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Fetch all lab results
  const fetchLabResults = async (page: number = 1) => {
    setLoading(true);
    try {
      // This is a placeholder - you'll need to create an API endpoint for fetching all lab results
      // For now, we'll simulate with empty data
      setLabResults([]);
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
      //   ...(filters.testCategory && { testCategory: filters.testCategory }),
      //   ...(filters.isAbnormal && { isAbnormal: filters.isAbnormal })
      // });
      // const response = await fetch(`/api/lab-results?${params.toString()}`);
      // const data = await response.json();
      // setLabResults(data.labResults || []);
      // setPagination(data.pagination);
    } catch (error) {
      console.error("Error fetching lab results:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabResults(1);
  }, [searchTerm, filters]);

  const handlePageChange = (page: number) => {
    fetchLabResults(page);
  };

  const formatPatientName = (labResult: LabResult) => {
    if (labResult.patient) {
      return `${labResult.patient.firstName} ${labResult.patient.lastName}`;
    }
    return "Unknown Patient";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Laboratory Results</CardTitle>
        <CardDescription>
          View and manage all laboratory test results in the system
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
                  placeholder="Search patients, test names, or notes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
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
          </div>

          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setFilters({ testCategory: "", isAbnormal: "" });
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-r-transparent" />
          </div>
        ) : labResults.length > 0 ? (
          <>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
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
                  {labResults.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell className="font-medium">
                        {formatPatientName(result)}
                        {result.patient?.age && (
                          <div className="text-sm text-muted-foreground">
                            {result.patient.age}y • {result.patient.gender}
                          </div>
                        )}
                      </TableCell>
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
                            <DropdownMenuItem onClick={() => onEdit(result)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onDelete(result.id)}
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
            <FlaskConical className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Lab Results Found</h3>
            <p className="text-muted-foreground">
              {searchTerm || filters.testCategory || filters.isAbnormal
                ? "No records match your search criteria"
                : "No laboratory results found in the system"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
