// components/vital-signs-form.tsx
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { VitalSigns, VitalSignsFormData, Patient } from "@/types/vital-signs";

interface VitalSignsFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vitalSigns?: VitalSigns | null;
  onSubmit: (data: VitalSignsFormData) => void;
  onCancel: () => void;
}

export default function VitalSignsForm({
  open,
  onOpenChange,
  vitalSigns,
  onSubmit,
  onCancel,
}: VitalSignsFormProps) {
  const [formData, setFormData] = useState<VitalSignsFormData>({
    patientId: "",
    visitId: "",
    bloodPressureSystolic: undefined,
    bloodPressureDiastolic: undefined,
    heartRate: undefined,
    temperature: undefined,
    weight: undefined,
    height: undefined,
    bloodSugar: undefined,
    oxygenSaturation: undefined,
    respiratoryRate: undefined,
    notes: "",
  });

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [bmi, setBmi] = useState<number | null>(null);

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
    if (vitalSigns) {
      setFormData({
        patientId: vitalSigns.patientId,
        visitId: vitalSigns.visitId || "",
        bloodPressureSystolic: vitalSigns.bloodPressureSystolic || undefined,
        bloodPressureDiastolic: vitalSigns.bloodPressureDiastolic || undefined,
        heartRate: vitalSigns.heartRate || undefined,
        temperature: vitalSigns.temperature || undefined,
        weight: vitalSigns.weight || undefined,
        height: vitalSigns.height || undefined,
        bloodSugar: vitalSigns.bloodSugar || undefined,
        oxygenSaturation: vitalSigns.oxygenSaturation || undefined,
        respiratoryRate: vitalSigns.respiratoryRate || undefined,
        notes: vitalSigns.notes || "",
      });
      setBmi(vitalSigns.bmi || null);
    } else {
      setFormData({
        patientId: "",
        visitId: "",
        bloodPressureSystolic: undefined,
        bloodPressureDiastolic: undefined,
        heartRate: undefined,
        temperature: undefined,
        weight: undefined,
        height: undefined,
        bloodSugar: undefined,
        oxygenSaturation: undefined,
        respiratoryRate: undefined,
        notes: "",
      });
      setBmi(null);
    }
  }, [vitalSigns, open]);

  // Calculate BMI when weight or height changes
  useEffect(() => {
    if (formData.weight && formData.height && formData.height > 0) {
      const heightInMeters = formData.height / 100;
      const calculatedBmi = formData.weight / (heightInMeters * heightInMeters);
      setBmi(Number(calculatedBmi.toFixed(1)));
    } else {
      setBmi(null);
    }
  }, [formData.weight, formData.height]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleNumberInputChange = (
    field: keyof VitalSignsFormData,
    value: string
  ) => {
    const numValue = value === "" ? undefined : Number(value);
    setFormData((prev) => ({ ...prev, [field]: numValue }));
  };

  const getBMICategory = (bmiValue: number) => {
    if (bmiValue < 18.5)
      return { category: "Underweight", color: "text-yellow-600" };
    if (bmiValue < 25) return { category: "Normal", color: "text-green-600" };
    if (bmiValue < 30)
      return { category: "Overweight", color: "text-orange-600" };
    return { category: "Obese", color: "text-red-600" };
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {vitalSigns ? "Edit Vital Signs" : "Record New Vital Signs"}
          </DialogTitle>
          <DialogDescription>
            {vitalSigns
              ? "Update the vital signs record"
              : "Enter patient vital signs measurements"}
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Blood Pressure */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Blood Pressure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="systolic">Systolic</Label>
                    <Input
                      id="systolic"
                      type="number"
                      placeholder="120"
                      value={formData.bloodPressureSystolic || ""}
                      onChange={(e) =>
                        handleNumberInputChange(
                          "bloodPressureSystolic",
                          e.target.value
                        )
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="diastolic">Diastolic</Label>
                    <Input
                      id="diastolic"
                      type="number"
                      placeholder="80"
                      value={formData.bloodPressureDiastolic || ""}
                      onChange={(e) =>
                        handleNumberInputChange(
                          "bloodPressureDiastolic",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>
                {formData.bloodPressureSystolic &&
                  formData.bloodPressureDiastolic && (
                    <div className="text-sm text-muted-foreground">
                      {formData.bloodPressureSystolic}/
                      {formData.bloodPressureDiastolic} mmHg
                    </div>
                  )}
              </CardContent>
            </Card>

            {/* Heart Rate */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Heart Rate</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="heartRate">BPM</Label>
                  <Input
                    id="heartRate"
                    type="number"
                    placeholder="72"
                    value={formData.heartRate || ""}
                    onChange={(e) =>
                      handleNumberInputChange("heartRate", e.target.value)
                    }
                  />
                </div>
                {formData.heartRate && (
                  <div className="text-sm text-muted-foreground">
                    {formData.heartRate} BPM
                    {formData.heartRate < 60 && (
                      <span className="text-red-600 ml-2">(Bradycardia)</span>
                    )}
                    {formData.heartRate > 100 && (
                      <span className="text-red-600 ml-2">(Tachycardia)</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Temperature */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Temperature</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="temperature">°C</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    placeholder="36.6"
                    value={formData.temperature || ""}
                    onChange={(e) =>
                      handleNumberInputChange("temperature", e.target.value)
                    }
                  />
                </div>
                {formData.temperature && (
                  <div className="text-sm text-muted-foreground">
                    {formData.temperature}°C
                    {formData.temperature > 37.5 && (
                      <span className="text-red-600 ml-2">(Fever)</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Oxygen Saturation */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Oxygen Saturation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="oxygenSaturation">SpO₂</Label>
                  <Input
                    id="oxygenSaturation"
                    type="number"
                    placeholder="98"
                    value={formData.oxygenSaturation || ""}
                    onChange={(e) =>
                      handleNumberInputChange(
                        "oxygenSaturation",
                        e.target.value
                      )
                    }
                  />
                </div>
                {formData.oxygenSaturation && (
                  <div className="text-sm text-muted-foreground">
                    {formData.oxygenSaturation}%
                    {formData.oxygenSaturation < 95 && (
                      <span className="text-red-600 ml-2">(Low)</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Respiratory Rate */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Respiratory Rate</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="respiratoryRate">Breaths/min</Label>
                  <Input
                    id="respiratoryRate"
                    type="number"
                    placeholder="16"
                    value={formData.respiratoryRate || ""}
                    onChange={(e) =>
                      handleNumberInputChange("respiratoryRate", e.target.value)
                    }
                  />
                </div>
                {formData.respiratoryRate && (
                  <div className="text-sm text-muted-foreground">
                    {formData.respiratoryRate} breaths/min
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Blood Sugar */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Blood Sugar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="bloodSugar">mg/dL</Label>
                  <Input
                    id="bloodSugar"
                    type="number"
                    placeholder="100"
                    value={formData.bloodSugar || ""}
                    onChange={(e) =>
                      handleNumberInputChange("bloodSugar", e.target.value)
                    }
                  />
                </div>
                {formData.bloodSugar && (
                  <div className="text-sm text-muted-foreground">
                    {formData.bloodSugar} mg/dL
                    {formData.bloodSugar > 126 && (
                      <span className="text-red-600 ml-2">(High)</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Weight and Height */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                step="0.1"
                placeholder="70"
                value={formData.weight || ""}
                onChange={(e) =>
                  handleNumberInputChange("weight", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                placeholder="175"
                value={formData.height || ""}
                onChange={(e) =>
                  handleNumberInputChange("height", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label>BMI</Label>
              <div className="p-2 border rounded-md bg-muted/50">
                {bmi ? (
                  <div>
                    <div className="font-medium">{bmi}</div>
                    <div className={`text-sm ${getBMICategory(bmi).color}`}>
                      {getBMICategory(bmi).category}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground text-sm">
                    Enter weight and height
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes or observations..."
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
              {vitalSigns ? "Update Vital Signs" : "Record Vital Signs"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
