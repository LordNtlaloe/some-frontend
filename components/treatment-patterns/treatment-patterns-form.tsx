// components/TreatmentPatternForm.tsx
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
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

interface TreatmentPatternFormProps {
  onSubmit: (data: any) => Promise<any>;
  onSuccess?: () => void;
}

export function TreatmentPatternForm({
  onSubmit,
  onSuccess,
}: TreatmentPatternFormProps) {
  const [formData, setFormData] = useState({
    patientId: "",
    patternType: "",
    description: "",
    frequency: "",
    confidence: 80,
    isActive: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit(formData);

      // Reset form on success
      setFormData({
        patientId: "",
        patternType: "",
        description: "",
        frequency: "",
        confidence: 80,
        isActive: true,
      });

      // Show success message using Sonner
      toast.success("Pattern created successfully", {
        description: "The treatment pattern has been added to the system.",
      });

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error creating treatment pattern:", error);
      // Show error message using Sonner
      toast.error("Error creating pattern", {
        description:
          "There was an error creating the treatment pattern. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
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

  const patternTypes = [
    "MEDICATION_RESPONSE",
    "TREATMENT_EFFECTIVENESS",
    "SIDE_EFFECTS",
    "COMPLIANCE",
    "RECURRENCE",
    "SEASONAL",
    "BEHAVIORAL",
    "LIFESTYLE",
    "VITAL_SIGNS",
    "LAB_RESULTS",
  ];

  const frequencies = [
    "DAILY",
    "WEEKLY",
    "MONTHLY",
    "QUARTERLY",
    "YEARLY",
    "SEASONAL",
    "OCCASIONAL",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Treatment Pattern</CardTitle>
        <CardDescription>
          Add a new AI-detected treatment pattern for a patient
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
                disabled={isSubmitting}
              />
            </div>

            {/* Pattern Type */}
            <div className="space-y-2">
              <Label htmlFor="patternType">Pattern Type *</Label>
              <Select
                value={formData.patternType}
                onValueChange={(value) =>
                  handleSelectChange("patternType", value)
                }
                disabled={isSubmitting}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select pattern type" />
                </SelectTrigger>
                <SelectContent>
                  {patternTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Frequency */}
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value) =>
                  handleSelectChange("frequency", value)
                }
                disabled={isSubmitting}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  {frequencies.map((frequency) => (
                    <SelectItem key={frequency} value={frequency}>
                      {frequency.toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Describe the treatment pattern in detail..."
              disabled={isSubmitting}
            />
          </div>

          {/* Confidence */}
          <div className="space-y-4">
            <Label htmlFor="confidence">
              Confidence Level: {formData.confidence}%
            </Label>
            <Slider
              value={[formData.confidence]}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, confidence: value[0] }))
              }
              max={100}
              step={1}
              className="w-full"
              disabled={isSubmitting}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>

          {/* Active Status */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked as boolean })
              }
              disabled={isSubmitting}
            />
            <Label htmlFor="isActive" className="text-sm font-normal">
              Mark as active pattern
            </Label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Treatment Pattern"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
