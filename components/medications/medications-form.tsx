// components/medication-form.tsx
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
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  CalendarIcon,
  Loader2,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Medication, MedicationFormData, Patient } from "@/types/medications";

interface MedicationFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medication?: Medication | null;
  onSubmit: (data: MedicationFormData) => void;
  onCancel: () => void;
}

const COMMON_MEDICATIONS = [
  "Amoxicillin",
  "Lisinopril",
  "Atorvastatin",
  "Metformin",
  "Levothyroxine",
  "Albuterol",
  "Omeprazole",
  "Losartan",
  "Sertraline",
  "Simvastatin",
  "Metoprolol",
  "Amlodipine",
  "Hydrochlorothiazide",
  "Gabapentin",
  "Pantoprazole",
];

const ROUTES = [
  "Oral",
  "Topical",
  "Inhalation",
  "Intravenous",
  "Intramuscular",
  "Subcutaneous",
  "Sublingual",
  "Rectal",
  "Ophthalmic",
  "Otic",
];

const FREQUENCIES = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Four times daily",
  "Every 6 hours",
  "Every 8 hours",
  "Every 12 hours",
  "Once weekly",
  "As needed",
  "Before meals",
  "After meals",
  "At bedtime",
];

export default function MedicationForm({
  open,
  onOpenChange,
  medication,
  onSubmit,
  onCancel,
}: MedicationFormProps) {
  const [formData, setFormData] = useState<MedicationFormData>({
    patientId: "",
    name: "",
    dosage: "",
    frequency: "",
    route: "",
    purpose: "",
    startDate: new Date().toISOString(),
    endDate: "",
    isActive: true,
    prescribedBy: "",
    notes: "",
  });

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);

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

  useEffect(() => {
    if (open) {
      fetchPatients();
    }
  }, [open]);

  useEffect(() => {
    if (medication) {
      setFormData({
        patientId: medication.patientId,
        name: medication.name,
        dosage: medication.dosage,
        frequency: medication.frequency,
        route: medication.route || "",
        purpose: medication.purpose || "",
        startDate: medication.startDate,
        endDate: medication.endDate || "",
        isActive: medication.isActive,
        prescribedBy: medication.prescribedBy || "",
        notes: medication.notes || "",
      });
    } else {
      setFormData({
        patientId: "",
        name: "",
        dosage: "",
        frequency: "",
        route: "",
        purpose: "",
        startDate: new Date().toISOString(),
        endDate: "",
        isActive: true,
        prescribedBy: "",
        notes: "",
      });
    }
  }, [medication, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      setFormData((prev) => ({ ...prev, startDate: date.toISOString() }));
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      setFormData((prev) => ({ ...prev, endDate: date.toISOString() }));
    }
  };

  const isExpired = () => {
    if (!formData.endDate) return false;
    return new Date(formData.endDate) < new Date();
  };

  const isActiveCourse = () => {
    if (!formData.isActive) return false;
    if (!formData.endDate) return true;
    return new Date(formData.endDate) >= new Date();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {medication ? "Edit Medication" : "Prescribe New Medication"}
          </DialogTitle>
          <DialogDescription>
            {medication
              ? "Update the medication details"
              : "Enter patient medication prescription"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Selection */}
          <div className="space-y-2">
            <Label htmlFor="patientId">Patient *</Label>
            <Select
              value={formData.patientId}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, patientId: value }))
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
                  <SelectItem value="" disabled>
                    No patients found
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Medication Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Medication Name *</Label>
              <Select
                value={formData.name}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, name: value }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select medication" />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_MEDICATIONS.map((med) => (
                    <SelectItem key={med} value={med}>
                      {med}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!COMMON_MEDICATIONS.includes(formData.name) && formData.name && (
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Enter medication name"
                  required
                />
              )}
            </div>

            {/* Dosage */}
            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage *</Label>
              <Input
                id="dosage"
                placeholder="e.g., 500mg, 10mg, 1 tablet"
                value={formData.dosage}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, dosage: e.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Frequency */}
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency *</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, frequency: value }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCIES.map((freq) => (
                    <SelectItem key={freq} value={freq}>
                      {freq}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Route */}
            <div className="space-y-2">
              <Label htmlFor="route">Route of Administration</Label>
              <Select
                value={formData.route}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, route: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select route" />
                </SelectTrigger>
                <SelectContent>
                  {ROUTES.map((route) => (
                    <SelectItem key={route} value={route}>
                      {route}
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
              placeholder="e.g., Hypertension, Diabetes, Pain management"
              value={formData.purpose}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, purpose: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start Date */}
            <div className="space-y-2">
              <Label>Start Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.startDate ? (
                      format(new Date(formData.startDate), "PPP")
                    ) : (
                      <span>Select date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={new Date(formData.startDate)}
                    onSelect={handleStartDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label>End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.endDate ? (
                      format(new Date(formData.endDate), "PPP")
                    ) : (
                      <span>Select date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={
                      formData.endDate ? new Date(formData.endDate) : undefined
                    }
                    onSelect={handleEndDateSelect}
                    initialFocus
                    disabled={(date) => date < new Date(formData.startDate)}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Prescribed By */}
          <div className="space-y-2">
            <Label htmlFor="prescribedBy">Prescribed By</Label>
            <Input
              id="prescribedBy"
              placeholder="e.g., Dr. Smith, Dr. Johnson"
              value={formData.prescribedBy}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  prescribedBy: e.target.value,
                }))
              }
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, isActive: checked }))
              }
            />
            <Label htmlFor="isActive">Active medication</Label>
          </div>

          {/* Status Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Medication Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                {isActiveCourse() ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <Badge variant="default">ACTIVE</Badge>
                    <span className="text-sm text-muted-foreground">
                      Current medication course
                    </span>
                  </>
                ) : isExpired() ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <Badge variant="destructive">EXPIRED</Badge>
                    <span className="text-sm text-muted-foreground">
                      Course completed on{" "}
                      {formData.endDate &&
                        format(new Date(formData.endDate), "PPP")}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <Badge variant="outline">INACTIVE</Badge>
                    <span className="text-sm text-muted-foreground">
                      Medication not currently active
                    </span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional instructions, side effects, or special considerations..."
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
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
              {medication ? "Update Medication" : "Prescribe Medication"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
