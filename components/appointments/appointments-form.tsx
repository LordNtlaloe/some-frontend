"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Appointment,
  AppointmentFormData,
  AppointmentStatus,
  VisitType,
  Patient,
  Staff,
} from "@/types/appointments";

interface AppointmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment?: Appointment | null;
  onSubmit: (data: AppointmentFormData) => void;
  onCancel: () => void;
}

export default function AppointmentForm({
  open,
  onOpenChange,
  appointment,
  onSubmit,
  onCancel,
}: AppointmentFormProps) {
  const [formData, setFormData] = useState<AppointmentFormData>({
    patientId: "",
    staffId: undefined,
    scheduledAt: new Date().toISOString(),
    duration: 30,
    purpose: "",
    type: VisitType.CHECKUP,
    status: AppointmentStatus.SCHEDULED,
    notes: "",
  });

  const [patients, setPatients] = useState<Patient[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(false);

  // Fetch patients from API
  const fetchPatients = async () => {
    setLoadingPatients(true);
    try {
      const response = await fetch("/api/patients?limit=100");
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || data || []);
      } else {
        console.error("Failed to fetch patients:", response.status);
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoadingPatients(false);
    }
  };

  // Fetch staff from API
  const fetchStaff = async () => {
    setLoadingStaff(true);
    try {
      const response = await fetch("/api/staff?limit=100");
      if (response.ok) {
        const data = await response.json();
        console.log("Staff API response:", data); // Debug log

        // Extract staff array from the response - FIXED
        const staffData = data.staff || data || [];
        console.log("Staff data:", staffData); // Debug log

        setStaff(staffData);
      } else {
        console.error("Failed to fetch staff:", response.status);
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
    } finally {
      setLoadingStaff(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchPatients();
      fetchStaff();
    }
  }, [open]);

  useEffect(() => {
    if (appointment) {
      setFormData({
        patientId: appointment.patientId,
        staffId: appointment.staffId || undefined,
        scheduledAt: appointment.scheduledAt,
        duration: appointment.duration,
        purpose: appointment.purpose || "",
        type: appointment.type,
        status: appointment.status,
        notes: appointment.notes || "",
      });
    } else {
      setFormData({
        patientId: "",
        staffId: undefined,
        scheduledAt: new Date().toISOString(),
        duration: 30,
        purpose: "",
        type: VisitType.CHECKUP,
        status: AppointmentStatus.SCHEDULED,
        notes: "",
      });
    }
  }, [appointment, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.patientId) {
      alert("Please select a patient");
      return;
    }

    if (!formData.scheduledAt) {
      alert("Please select a date and time");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      const currentTime = new Date(formData.scheduledAt);
      date.setHours(currentTime.getHours(), currentTime.getMinutes());
      setFormData((prev) => ({ ...prev, scheduledAt: date.toISOString() }));
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDate = new Date(formData.scheduledAt);
    newDate.setHours(hours, minutes);
    setFormData((prev) => ({ ...prev, scheduledAt: newDate.toISOString() }));
  };

  const getFormattedTime = (dateString: string) => {
    try {
      return format(new Date(dateString), "HH:mm");
    } catch (error) {
      return "00:00";
    }
  };

  // Fix date comparison for disabled dates
  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  // Get current Select value for staff
  const getStaffSelectValue = () => {
    return formData.staffId || "unassigned";
  };

  // Handle staff selection change
  const handleStaffChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      staffId: value === "unassigned" ? undefined : value,
    }));
  };

  // Helper function to get staff member display name - FIXED
  const getStaffDisplayName = (staffMember: any) => {
    // Use the direct properties from staff API response
    if (staffMember.firstName && staffMember.lastName) {
      return `${staffMember.firstName} ${staffMember.lastName}`;
    }

    // Fallback to user name if available
    if (staffMember.user?.name) {
      return staffMember.user.name;
    }

    // Final fallback
    return staffMember.user?.email || "Unknown Staff";
  };

  // Helper function to get staff department/specialization - FIXED
  const getStaffDetails = (staffMember: any) => {
    const details = [];

    // Use direct properties from staff API response
    if (staffMember.department) {
      details.push(staffMember.department);
    }
    if (staffMember.specialization) {
      details.push(staffMember.specialization);
    }

    // Include role from user object
    if (staffMember.user?.role) {
      details.push(staffMember.user.role);
    }

    return details.length > 0 ? ` (${details.join(" - ")})` : "";
  };

  // Safe staff array check
  const safeStaff = Array.isArray(staff) ? staff : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {appointment ? "Edit Appointment" : "Create New Appointment"}
          </DialogTitle>
          <DialogDescription>
            {appointment
              ? "Update the appointment details"
              : "Schedule a new appointment for a patient"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Patient Selection */}
            <div className="space-y-2">
              <Label htmlFor="patientId">Patient *</Label>
              <Select
                value={formData.patientId}
                onValueChange={(value: string) =>
                  setFormData((prev) => ({ ...prev, patientId: value }))
                }
                required
                disabled={loadingPatients}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent>
                  {loadingPatients ? (
                    <SelectItem value="loading-patients" disabled>
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading patients...
                      </div>
                    </SelectItem>
                  ) : (
                    <>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.firstName} {patient.lastName}
                          {patient.age &&
                            ` (${patient.age}${
                              patient.gender ? `, ${patient.gender}` : ""
                            })`}
                        </SelectItem>
                      ))}
                      {patients.length === 0 && (
                        <SelectItem value="no-patients" disabled>
                          No patients found
                        </SelectItem>
                      )}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Staff Assignment */}
            <div className="space-y-2">
              <Label htmlFor="staffId">Assign Staff</Label>
              <Select
                value={getStaffSelectValue()}
                onValueChange={handleStaffChange}
                disabled={loadingStaff}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select staff (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {loadingStaff ? (
                    <SelectItem value="loading-staff" disabled>
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading staff...
                      </div>
                    </SelectItem>
                  ) : (
                    <>
                      <SelectItem value="unassigned">Not assigned</SelectItem>
                      {safeStaff.map((staffMember) => (
                        <SelectItem key={staffMember.id} value={staffMember.id}>
                          {getStaffDisplayName(staffMember)}
                          {getStaffDetails(staffMember)}
                        </SelectItem>
                      ))}
                      {safeStaff.length === 0 && !loadingStaff && (
                        <SelectItem value="no-staff" disabled>
                          No staff members available
                        </SelectItem>
                      )}
                    </>
                  )}
                </SelectContent>
              </Select>
              {/* Debug info - remove after testing */}
              {safeStaff.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Loaded {safeStaff.length} staff member(s)
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Date Selection */}
            <div className="space-y-2">
              <Label>Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.scheduledAt && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.scheduledAt ? (
                      format(new Date(formData.scheduledAt), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={new Date(formData.scheduledAt)}
                    onSelect={handleDateSelect}
                    initialFocus
                    disabled={isDateDisabled}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Time Selection */}
            <div className="space-y-2">
              <Label htmlFor="time">Time *</Label>
              <Input
                type="time"
                value={getFormattedTime(formData.scheduledAt)}
                onChange={handleTimeChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes) *</Label>
              <Select
                value={formData.duration.toString()}
                onValueChange={(value: string) =>
                  setFormData((prev) => ({
                    ...prev,
                    duration: parseInt(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                  <SelectItem value="90">90 minutes</SelectItem>
                  <SelectItem value="120">120 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Appointment Type */}
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: string) =>
                  setFormData((prev) => ({ ...prev, type: value as VisitType }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(VisitType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select
                value={formData.status}
                onValueChange={(value: string) =>
                  setFormData((prev) => ({
                    ...prev,
                    status: value as AppointmentStatus,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(AppointmentStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Purpose */}
          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose</Label>
            <Input
              id="purpose"
              placeholder="Brief description of the appointment purpose"
              value={formData.purpose}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData((prev) => ({ ...prev, purpose: e.target.value }))
              }
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes about the appointment"
              value={formData.notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
              }
              rows={4}
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {appointment ? "Update Appointment" : "Create Appointment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
