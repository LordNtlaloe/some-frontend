// components/lab-results-form.tsx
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertTriangle, CheckCircle } from "lucide-react";
import { LabResult, LabResultFormData, Patient } from "@/types/lab-results";

interface LabResultsFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  labResult?: LabResult | null;
  onSubmit: (data: LabResultFormData) => void;
  onCancel: () => void;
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

const COMMON_TESTS = {
  HEMATOLOGY: [
    "Complete Blood Count",
    "Hemoglobin",
    "Hematocrit",
    "White Blood Count",
    "Platelet Count",
  ],
  BIOCHEMISTRY: [
    "Glucose",
    "Creatinine",
    "Urea",
    "Liver Function Tests",
    "Electrolytes",
  ],
  MICROBIOLOGY: [
    "Blood Culture",
    "Urine Culture",
    "Stool Culture",
    "Sensitivity Testing",
  ],
  IMMUNOLOGY: [
    "HIV Test",
    "Hepatitis Panel",
    "Autoimmune Panel",
    "Allergy Testing",
  ],
  ENDOCRINOLOGY: ["Thyroid Panel", "Cortisol", "Testosterone", "Estrogen"],
  URINALYSIS: ["Urinalysis", "Microalbumin", "Urine Culture"],
};

export default function LabResultsForm({
  open,
  onOpenChange,
  labResult,
  onSubmit,
  onCancel,
}: LabResultsFormProps) {
  const [formData, setFormData] = useState<LabResultFormData>({
    patientId: "",
    visitId: "",
    testName: "",
    testCategory: "",
    resultValue: "",
    normalRange: "",
    units: "",
    isAbnormal: false,
    notes: "",
  });

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [availableTests, setAvailableTests] = useState<string[]>([]);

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
    if (labResult) {
      setFormData({
        patientId: labResult.patientId,
        visitId: labResult.visitId || "",
        testName: labResult.testName,
        testCategory: labResult.testCategory,
        resultValue: labResult.resultValue,
        normalRange: labResult.normalRange || "",
        units: labResult.units || "",
        isAbnormal: labResult.isAbnormal,
        notes: labResult.notes || "",
      });
    } else {
      setFormData({
        patientId: "",
        visitId: "",
        testName: "",
        testCategory: "",
        resultValue: "",
        normalRange: "",
        units: "",
        isAbnormal: false,
        notes: "",
      });
    }
  }, [labResult, open]);

  // Update available tests when category changes
  useEffect(() => {
    if (
      formData.testCategory &&
      COMMON_TESTS[formData.testCategory as keyof typeof COMMON_TESTS]
    ) {
      setAvailableTests(
        COMMON_TESTS[formData.testCategory as keyof typeof COMMON_TESTS]
      );
    } else {
      setAvailableTests([]);
    }
  }, [formData.testCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  const isResultInNormalRange = () => {
    if (!formData.resultValue || !formData.normalRange) return null;

    try {
      const result = parseFloat(formData.resultValue);
      const normalRange = formData.normalRange;

      // Handle different normal range formats: "min-max", ">min", "<max"
      if (normalRange.includes("-")) {
        const [min, max] = normalRange.split("-").map(parseFloat);
        return result >= min && result <= max;
      } else if (normalRange.startsWith(">")) {
        const min = parseFloat(normalRange.slice(1));
        return result > min;
      } else if (normalRange.startsWith("<")) {
        const max = parseFloat(normalRange.slice(1));
        return result < max;
      }

      return null;
    } catch {
      return null;
    }
  };

  const resultStatus = isResultInNormalRange();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {labResult ? "Edit Lab Result" : "Record New Lab Result"}
          </DialogTitle>
          <DialogDescription>
            {labResult
              ? "Update the laboratory test result"
              : "Enter patient laboratory test results"}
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
            {/* Test Category */}
            <div className="space-y-2">
              <Label htmlFor="testCategory">Test Category *</Label>
              <Select
                value={formData.testCategory}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    testCategory: value,
                    testName: "",
                  }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select test category" />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_TEST_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Test Name */}
            <div className="space-y-2">
              <Label htmlFor="testName">Test Name *</Label>
              <Select
                value={formData.testName}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, testName: value }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      availableTests.length > 0
                        ? "Select test"
                        : "Enter test name"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableTests.map((test) => (
                    <SelectItem key={test} value={test}>
                      {test}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {availableTests.length === 0 && (
                <Input
                  value={formData.testName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      testName: e.target.value,
                    }))
                  }
                  placeholder="Enter test name"
                  required
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Result Value */}
            <div className="space-y-2">
              <Label htmlFor="resultValue">Result Value *</Label>
              <Input
                id="resultValue"
                placeholder="e.g., 120, 7.4, Positive"
                value={formData.resultValue}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    resultValue: e.target.value,
                  }))
                }
                required
              />
            </div>

            {/* Normal Range */}
            <div className="space-y-2">
              <Label htmlFor="normalRange">Normal Range</Label>
              <Input
                id="normalRange"
                placeholder="e.g., 120-140, >100, <5.0"
                value={formData.normalRange}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    normalRange: e.target.value,
                  }))
                }
              />
            </div>

            {/* Units */}
            <div className="space-y-2">
              <Label htmlFor="units">Units</Label>
              <Input
                id="units"
                placeholder="e.g., mg/dL, mmol/L, %"
                value={formData.units}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, units: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Result Status Display */}
          {resultStatus !== null && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  {resultStatus ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-green-600">
                        Within Normal Range
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-red-600">Outside Normal Range</span>
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      Result: {formData.resultValue} {formData.units}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Normal Range: {formData.normalRange} {formData.units}
                    </div>
                  </div>
                  <Badge variant={resultStatus ? "default" : "destructive"}>
                    {resultStatus ? "NORMAL" : "ABNORMAL"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Abnormal Flag */}
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.isAbnormal}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, isAbnormal: checked }))
              }
            />
            <Label htmlFor="isAbnormal">Mark as abnormal result</Label>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes, interpretations, or clinical significance..."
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
              {labResult ? "Update Lab Result" : "Record Lab Result"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
