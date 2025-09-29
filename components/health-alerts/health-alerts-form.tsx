// components/HealthAlertForm.tsx
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface HealthAlertFormProps {
  onSubmit: (data: any) => void;
}

export function HealthAlertForm({ onSubmit }: HealthAlertFormProps) {
  const [formData, setFormData] = useState({
    patientId: "",
    type: "",
    title: "",
    message: "",
    severity: "MEDIUM" as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
    relatedData: "",
    acknowledged: false,
    acknowledgedBy: "",
    isResolved: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      patientId: "",
      type: "",
      title: "",
      message: "",
      severity: "MEDIUM",
      relatedData: "",
      acknowledged: false,
      acknowledgedBy: "",
      isResolved: false,
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const alertTypes = [
    "VITAL_SIGNS",
    "LAB_RESULTS",
    "MEDICATION",
    "ALLERGY",
    "FALL_RISK",
    "INFECTION",
    "READMISSION_RISK",
    "OTHER",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Health Alert</CardTitle>
        <CardDescription>
          Create a new health alert for a patient
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient ID */}
            <div className="space-y-2">
              <Label htmlFor="patientId">Patient ID *</Label>
              <Input
                id="patientId"
                name="patientId"
                value={formData.patientId}
                onChange={handleChange}
                required
                placeholder="Enter patient ID"
              />
            </div>

            {/* Alert Type */}
            <div className="space-y-2">
              <Label htmlFor="type">Alert Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => handleSelectChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select alert type" />
                </SelectTrigger>
                <SelectContent>
                  {alertTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter alert title"
              />
            </div>

            {/* Severity */}
            <div className="space-y-2">
              <Label htmlFor="severity">Severity *</Label>
              <Select
                value={formData.severity}
                onValueChange={(
                  value: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
                ) => handleSelectChange("severity", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="CRITICAL">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Enter detailed alert message..."
            />
          </div>

          {/* Related Data */}
          <div className="space-y-2">
            <Label htmlFor="relatedData">Related Data</Label>
            <Textarea
              id="relatedData"
              name="relatedData"
              value={formData.relatedData}
              onChange={handleChange}
              rows={2}
              placeholder="Enter any related data or context..."
            />
          </div>

          {/* Status Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="acknowledged"
                  checked={formData.acknowledged}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      acknowledged: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="acknowledged" className="text-sm font-normal">
                  Mark as acknowledged
                </Label>
              </div>
              {formData.acknowledged && (
                <div className="space-y-2">
                  <Label htmlFor="acknowledgedBy">Acknowledged By</Label>
                  <Input
                    id="acknowledgedBy"
                    name="acknowledgedBy"
                    value={formData.acknowledgedBy}
                    onChange={handleChange}
                    placeholder="Enter your name"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isResolved"
                checked={formData.isResolved}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isResolved: checked as boolean })
                }
              />
              <Label htmlFor="isResolved" className="text-sm font-normal">
                Mark as resolved
              </Label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button type="submit">Create Health Alert</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
