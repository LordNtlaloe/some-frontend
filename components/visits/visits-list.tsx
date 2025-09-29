// components/visit-list.tsx
"use client";

import { useState, useMemo } from "react";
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
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import { Visit, VisitType } from "@/types/visits";

interface VisitListProps {
  visits: Visit[];
  onEdit: (visit: Visit) => void;
  onDelete: (id: string) => void;
  onViewDetails: (visit: Visit) => void;
  getVisitTypeColor: (type: VisitType) => string;
}

export default function VisitList({
  visits,
  onEdit,
  onDelete,
  onViewDetails,
  getVisitTypeColor,
}: VisitListProps) {
  const [filters, setFilters] = useState({
    type: "",
    search: "",
  });

  const filteredVisits = useMemo(() => {
    let filtered = visits;

    if (filters.type) {
      filtered = filtered.filter((visit) => visit.visitType === filters.type);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (visit) =>
          visit.patient.firstName.toLowerCase().includes(searchLower) ||
          visit.patient.lastName.toLowerCase().includes(searchLower) ||
          visit.chiefComplaint?.toLowerCase().includes(searchLower)
      );
    }

    // Sort by date (newest first)
    filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return filtered;
  }, [visits, filters]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Patient Visits</CardTitle>
        <CardDescription>
          View and manage all patient visits in the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              value={filters.type}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.values(VisitType).map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex-1">
              <Input
                placeholder="Search patients or chief complaint..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Chief Complaint</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Follow-up</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVisits.map((visit) => (
                <TableRow key={visit.id}>
                  <TableCell className="font-medium">
                    {visit.patient.firstName} {visit.patient.lastName}
                    <div className="text-sm text-muted-foreground">
                      {visit.patient.age}y • {visit.patient.gender}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {new Date(visit.date).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(visit.date).toLocaleTimeString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getVisitTypeColor(visit.visitType)}>
                      {visit.visitType.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {visit.chiefComplaint || "N/A"}
                  </TableCell>
                  <TableCell>
                    {visit.assignedStaff ? (
                      <div>
                        <div className="font-medium">
                          {visit.assignedStaff.firstName}{" "}
                          {visit.assignedStaff.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {visit.assignedStaff.department}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">
                        Not assigned
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={visit.followUpRequired ? "default" : "outline"}
                    >
                      {visit.followUpRequired
                        ? `Due: ${
                            visit.followUpDate
                              ? new Date(
                                  visit.followUpDate
                                ).toLocaleDateString()
                              : "N/A"
                          }`
                        : "Not required"}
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
                        <DropdownMenuItem onClick={() => onViewDetails(visit)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(visit)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(visit.id)}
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

        {filteredVisits.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No visits found matching your filters.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
