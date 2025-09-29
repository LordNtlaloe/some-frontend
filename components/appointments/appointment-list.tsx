// components/AppointmentList.tsx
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
import { MoreHorizontal, Edit, Trash2, Send } from "lucide-react";
import { Appointment, AppointmentStatus, VisitType } from "@/types/appointments";

interface AppointmentListProps {
  appointments: Appointment[];
  onEdit: (appointment: Appointment) => void;
  onDelete: (id: string) => void;
  onSendReminder: (id: string) => void;
}

export default function AppointmentList({
  appointments,
  onEdit,
  onDelete,
  onSendReminder,
}: AppointmentListProps) {
  const [filters, setFilters] = useState({
    status: "",
    type: "",
    search: "",
  });
  const [sortBy, setSortBy] = useState<"scheduledAt" | "patientName">(
    "scheduledAt"
  );

  const filteredAppointments = useMemo(() => {
    let filtered = appointments;

    if (filters.status) {
      filtered = filtered.filter((apt) => apt.status === filters.status);
    }

    if (filters.type) {
      filtered = filtered.filter((apt) => apt.type === filters.type);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (apt) =>
          apt.patient.firstName.toLowerCase().includes(searchLower) ||
          apt.patient.lastName.toLowerCase().includes(searchLower) ||
          apt.purpose?.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === "scheduledAt") {
        return (
          new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
        );
      } else {
        return `${a.patient.firstName} ${a.patient.lastName}`.localeCompare(
          `${b.patient.firstName} ${b.patient.lastName}`
        );
      }
    });

    return filtered;
  }, [appointments, filters, sortBy]);

  const getStatusBadge = (status: AppointmentStatus) => {
    const statusConfig = {
      [AppointmentStatus.SCHEDULED]: {
        variant: "secondary" as const,
        label: "Scheduled",
      },
      [AppointmentStatus.CONFIRMED]: {
        variant: "default" as const,
        label: "Confirmed",
      },
      [AppointmentStatus.CANCELLED]: {
        variant: "destructive" as const,
        label: "Cancelled",
      },
      [AppointmentStatus.COMPLETED]: {
        variant: "outline" as const,
        label: "Completed",
      },
      [AppointmentStatus.NO_SHOW]: {
        variant: "outline" as const,
        label: "No Show",
      },
    };

    const config = statusConfig[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTypeBadge = (type: VisitType) => {
    const typeConfig = {
      [VisitType.CHECKUP]: {
        variant: "secondary" as const,
        label: "Consultation",
      },
      [VisitType.FOLLOWUP]: {
        variant: "secondary" as const,
        label: "Follow Up",
      },
      [VisitType.EMERGENCY]: {
        variant: "destructive" as const,
        label: "Emergency",
      },
      [VisitType.ROUTINE]: {
        variant: "default" as const,
        label: "Routine Checkup",
      },
      [VisitType.SPECIALIST]: { variant: "outline" as const, label: "Surgery" },
    };

    const config = typeConfig[type];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appointment List</CardTitle>
        <CardDescription>
          View and manage appointments in a detailed list format
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              value={filters.status}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.values(AppointmentStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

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
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as any)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduledAt">Date</SelectItem>
                <SelectItem value="patientName">Patient Name</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1">
            <Input
              placeholder="Search patients or purpose..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAppointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell className="font-medium">
                    {appointment.patient.firstName}{" "}
                    {appointment.patient.lastName}
                    {appointment.patient.age && (
                      <div className="text-sm text-muted-foreground">
                        {appointment.patient.age}y •{" "}
                        {appointment.patient.gender}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {new Date(appointment.scheduledAt).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(appointment.scheduledAt).toLocaleTimeString()}
                    </div>
                  </TableCell>
                  <TableCell>{getTypeBadge(appointment.type)}</TableCell>
                  <TableCell>{getStatusBadge(appointment.status)}</TableCell>
                  <TableCell>
                    {appointment.assignedStaff ? (
                      <div>
                        <div className="font-medium">
                          {appointment.assignedStaff.firstName}{" "}
                          {appointment.assignedStaff.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {appointment.assignedStaff.department}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">
                        Not assigned
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {appointment.purpose || "N/A"}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(appointment)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onSendReminder(appointment.id)}
                          disabled={appointment.reminderSent}
                        >
                          <Send className="mr-2 h-4 w-4" />
                          Send Reminder
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete(appointment.id)}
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

        {filteredAppointments.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No appointments found matching your filters.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
