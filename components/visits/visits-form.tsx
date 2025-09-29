// components/visit-form.tsx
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
import { Switch } from "@/components/ui/switch";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Visit, VisitFormData, VisitType, Patient, Staff } from "@/types/visits"

interface VisitFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visit?: Visit | null;
  onSubmit: (data: VisitFormData) => void;
  onCancel: () => void;
}

export default function VisitForm({
  open,
  onOpenChange,
  visit,
  onSubmit,
  onCancel,
}: VisitFormProps) {
  const [formData, setFormData] = useState<VisitFormData>({
    patientId: "",
    staffId: "",
    date: new Date().toISOString(),
    visitType: VisitType.CONSULTATION,
    chiefComplaint: "",
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
    notes: "",
    followUpRequired: false,
    followUpDate: "",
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
        setStaff(data.staff || data || []);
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
    if (visit) {
      setFormData({
        patientId: visit.patientId,
        staffId: visit.staffId || "",
        date: visit.date,
        visitType: visit.visitType,
        chiefComplaint: visit.chiefComplaint || "",
        subjective: visit.subjective || "",
        objective: visit.objective || "",
        assessment: visit.assessment || "",
        plan: visit.plan || "",
        notes: visit.notes || "",
        followUpRequired: visit.followUpRequired,
        followUpDate: visit.followUpDate || "",
      });
    } else {
      setFormData({
        patientId: "",
        staffId: "",
        date: new Date().toISOString(),
        visitType: VisitType.CONSULTATION,
        chiefComplaint: "",
        subjective: "",
        objective: "",
        assessment: "",
        plan: "",
        notes: "",
        followUpRequired: false,
        followUpDate: "",
      });
    }
  }, [visit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setFormData((prev: any) => ({ ...prev, date: date.toISOString() }));
    }
  };

  const handleFollowUpDateSelect = (date: Date | undefined) => {
    if (date) {
      setFormData((prev: any) => ({
        ...prev,
        followUpDate: date.toISOString(),
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{visit ? "Edit Visit" : "Create New Visit"}</DialogTitle>
          <DialogDescription>
            {visit
              ? "Update the visit details and SOAP notes"
              : "Create a new patient visit with SOAP documentation"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Patient Selection */}
            <div className="space-y-2">
              <Label htmlFor="patientId">Patient *</Label>
              <Select
                value={formData.patientId}
                onValueChange={(value) =>
                  setFormData((prev: any) => ({ ...prev, patientId: value }))
                }
                required
                disabled={loadingPatients}
              >
                <SelectTrigger>
                  {loadingPatients ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading patients...
                    </div>
                  ) : (
                    <SelectValue placeholder="Select a patient" />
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

            {/* Staff Assignment */}
            <div className="space-y-2">
              <Label htmlFor="staffId">Assigned Staff</Label>
              <Select
                value={formData.staffId}
                onValueChange={(value) =>
                  setFormData((prev: any) => ({ ...prev, staffId: value }))
                }
                disabled={loadingStaff}
              >
                <SelectTrigger>
                  {loadingStaff ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading staff...
                    </div>
                  ) : (
                    <SelectValue placeholder="Select staff (optional)" />
                  )}
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Not assigned</SelectItem>
                  {staff.map((staffMember) => (
                    <SelectItem key={staffMember.id} value={staffMember.id}>
                      {staffMember.firstName} {staffMember.lastName}
                      {staffMember.department && ` (${staffMember.department})`}
                    </SelectItem>
                  ))}
                  {staff.length === 0 && !loadingStaff && (
                    <SelectItem value="all" disabled>
                      No staff found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Visit Type */}
            <div className="space-y-2">
              <Label htmlFor="visitType">Visit Type *</Label>
              <Select
                value={formData.visitType}
                onValueChange={(value) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    visitType: value as VisitType,
                  }))
                }
                required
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Visit Date */}
            <div className="space-y-2">
              <Label>Visit Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.date ? (
                      format(new Date(formData.date), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={new Date(formData.date)}
                    onSelect={handleDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Follow-up Date */}
            <div className="space-y-2">
              <Label>Follow-up Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.followUpDate && "text-muted-foreground"
                    )}
                    disabled={!formData.followUpRequired}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.followUpDate ? (
                      format(new Date(formData.followUpDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={
                      formData.followUpDate
                        ? new Date(formData.followUpDate)
                        : undefined
                    }
                    onSelect={handleFollowUpDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Follow-up Required Switch */}
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.followUpRequired}
              onCheckedChange={(checked) =>
                setFormData((prev: any) => ({
                  ...prev,
                  followUpRequired: checked,
                }))
              }
            />
            <Label htmlFor="followUpRequired">Follow-up required</Label>
          </div>

          {/* Chief Complaint */}
          <div className="space-y-2">
            <Label htmlFor="chiefComplaint">Chief Complaint</Label>
            <Input
              id="chiefComplaint"
              placeholder="Patient's main reason for visit"
              value={formData.chiefComplaint}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  chiefComplaint: e.target.value,
                }))
              }
            />
          </div>

          {/* SOAP Notes */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">SOAP Notes</h3>

            <div className="space-y-2">
              <Label htmlFor="subjective">Subjective (S)</Label>
              <Textarea
                id="subjective"
                placeholder="Patient's subjective complaints, history, symptoms"
                value={formData.subjective}
                onChange={(e) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    subjective: e.target.value,
                  }))
                }
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="objective">Objective (O)</Label>
              <Textarea
                id="objective"
                placeholder="Objective findings, vital signs, exam results"
                value={formData.objective}
                onChange={(e) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    objective: e.target.value,
                  }))
                }
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assessment">Assessment (A)</Label>
              <Textarea
                id="assessment"
                placeholder="Assessment, diagnosis, clinical impression"
                value={formData.assessment}
                onChange={(e) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    assessment: e.target.value,
                  }))
                }
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan">Plan (P)</Label>
              <Textarea
                id="plan"
                placeholder="Treatment plan, medications, follow-up"
                value={formData.plan}
                onChange={(e) =>
                  setFormData((prev: any) => ({
                    ...prev,
                    plan: e.target.value,
                  }))
                }
                rows={3}
              />
            </div>
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any additional notes or comments"
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev: any) => ({ ...prev, notes: e.target.value }))
              }
              rows={3}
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
              {visit ? "Update Visit" : "Create Visit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
