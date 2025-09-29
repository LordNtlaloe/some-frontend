// components/diagnosis-form.tsx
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
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Diagnosis, DiagnosisFormData, Patient } from "@/types/diagnosis";

interface DiagnosisFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  diagnosis?: Diagnosis | null;
  onSubmit: (data: DiagnosisFormData) => void;
  onCancel: () => void;
}

const COMMON_DIAGNOSES = [
  "Hypertension",
  "Diabetes Mellitus Type 2",
  "Asthma",
  "Chronic Obstructive Pulmonary Disease",
  "Coronary Artery Disease",
  "Heart Failure",
  "Osteoarthritis",
  "Rheumatoid Arthritis",
  "Depression",
  "Anxiety Disorder",
  "Hyperlipidemia",
  "Hypothyroidism",
  "Gastroesophageal Reflux Disease",
  "Chronic Kidney Disease",
  "Migraine",
  "Obesity",
];

const ICD10_CODES: { [key: string]: string } = {
  Hypertension: "I10",
  "Diabetes Mellitus Type 2": "E11.9",
  Asthma: "J45.909",
  "Chronic Obstructive Pulmonary Disease": "J44.9",
  "Coronary Artery Disease": "I25.10",
  "Heart Failure": "I50.9",
  Osteoarthritis: "M19.90",
  "Rheumatoid Arthritis": "M06.9",
  Depression: "F32.9",
  "Anxiety Disorder": "F41.9",
  Hyperlipidemia: "E78.5",
  Hypothyroidism: "E03.9",
  "Gastroesophageal Reflux Disease": "K21.9",
  "Chronic Kidney Disease": "N18.9",
  Migraine: "G43.909",
  Obesity: "E66.9",
};

export default function DiagnosisForm({
  open,
  onOpenChange,
  diagnosis,
  onSubmit,
  onCancel,
}: DiagnosisFormProps) {
  const [formData, setFormData] = useState<DiagnosisFormData>({
    patientId: "",
    visitId: "",
    icd10Code: "",
    name: "",
    description: "",
    isChronic: false,
    isActive: true,
    resolvedAt: "",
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
    if (diagnosis) {
      setFormData({
        patientId: diagnosis.patientId,
        visitId: diagnosis.visitId || "",
        icd10Code: diagnosis.icd10Code || "",
        name: diagnosis.name,
        description: diagnosis.description || "",
        isChronic: diagnosis.isChronic,
        isActive: diagnosis.isActive,
        resolvedAt: diagnosis.resolvedAt || "",
      });
    } else {
      setFormData({
        patientId: "",
        visitId: "",
        icd10Code: "",
        name: "",
        description: "",
        isChronic: false,
        isActive: true,
        resolvedAt: "",
      });
    }
  }, [diagnosis, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleDiagnosisNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      icd10Code: ICD10_CODES[name] || prev.icd10Code,
    }));
  };

  const handleResolvedAtSelect = (date: Date | undefined) => {
    if (date) {
      setFormData((prev) => ({ ...prev, resolvedAt: date.toISOString() }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {diagnosis ? "Edit Diagnosis" : "Record New Diagnosis"}
          </DialogTitle>
          <DialogDescription>
            {diagnosis
              ? "Update the medical diagnosis"
              : "Enter patient medical diagnosis"}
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
                  <SelectItem value="all" disabled>
                    No patients found
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Diagnosis Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Diagnosis Name *</Label>
              <Select
                value={formData.name}
                onValueChange={handleDiagnosisNameChange}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select or enter diagnosis" />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_DIAGNOSES.map((diagnosis) => (
                    <SelectItem key={diagnosis} value={diagnosis}>
                      {diagnosis}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!COMMON_DIAGNOSES.includes(formData.name) && formData.name && (
                <Input
                  value={formData.name}
                  onChange={(e) => handleDiagnosisNameChange(e.target.value)}
                  placeholder="Enter diagnosis name"
                  required
                />
              )}
            </div>

            {/* ICD-10 Code */}
            <div className="space-y-2">
              <Label htmlFor="icd10Code">ICD-10 Code</Label>
              <Input
                id="icd10Code"
                placeholder="e.g., I10, E11.9"
                value={formData.icd10Code}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    icd10Code: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Additional details about the diagnosis..."
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              rows={3}
            />
          </div>

          {/* Status Switches */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Diagnosis Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive" className="flex items-center gap-2">
                    {formData.isActive ? (
                      <AlertTriangle className="h-4 w-4 text-orange-600" />
                    ) : (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    )}
                    Active Diagnosis
                  </Label>
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({ ...prev, isActive: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="isChronic"
                    className="flex items-center gap-2"
                  >
                    <Activity className="h-4 w-4 text-blue-600" />
                    Chronic Condition
                  </Label>
                  <Switch
                    checked={formData.isChronic}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({ ...prev, isChronic: checked }))
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Resolved Date */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Resolution Date</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label>Date Resolved</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.resolvedAt && "text-muted-foreground"
                        )}
                        disabled={formData.isActive}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.resolvedAt ? (
                          format(new Date(formData.resolvedAt), "PPP")
                        ) : (
                          <span>Select date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={
                          formData.resolvedAt
                            ? new Date(formData.resolvedAt)
                            : undefined
                        }
                        onSelect={handleResolvedAtSelect}
                        initialFocus
                        disabled={(date) => date > new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                  {formData.isActive && (
                    <p className="text-sm text-muted-foreground">
                      Resolution date can only be set for inactive diagnoses
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Current Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Badge variant={formData.isActive ? "destructive" : "default"}>
                  {formData.isActive ? "ACTIVE" : "RESOLVED"}
                </Badge>
                {formData.isChronic && (
                  <Badge variant="secondary">CHRONIC</Badge>
                )}
                {formData.resolvedAt && (
                  <span className="text-sm text-muted-foreground">
                    Resolved: {format(new Date(formData.resolvedAt), "PPP")}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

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
              {diagnosis ? "Update Diagnosis" : "Record Diagnosis"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
