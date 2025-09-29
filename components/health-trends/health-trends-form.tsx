// components/HealthTrendForm.tsx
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

interface HealthTrendFormProps {
  onSubmit: (data: any) => void;
}

export function HealthTrendForm({ onSubmit }: HealthTrendFormProps) {
  const [formData, setFormData] = useState({
    patientId: "",
    metric: "",
    trend: "STABLE" as "IMPROVING" | "DECLINING" | "STABLE",
    period: "",
    currentValue: 0,
    previousValue: 0,
    changePercentage: 0,
    summary: "",
    confidence: 80,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Calculate change percentage if not provided
    const calculatedChange =
      formData.changePercentage === 0 && formData.previousValue !== 0
        ? ((formData.currentValue - formData.previousValue) /
            formData.previousValue) *
          100
        : formData.changePercentage;

    const submitData = {
      ...formData,
      changePercentage: calculatedChange,
    };

    onSubmit(submitData);
    setFormData({
      patientId: "",
      metric: "",
      trend: "STABLE",
      period: "",
      currentValue: 0,
      previousValue: 0,
      changePercentage: 0,
      summary: "",
      confidence: 80,
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const metrics = [
    "BLOOD_PRESSURE_SYSTOLIC",
    "BLOOD_PRESSURE_DIASTOLIC",
    "HEART_RATE",
    "OXYGEN_SATURATION",
    "BLOOD_GLUCOSE",
    "CHOLESTEROL_TOTAL",
    "CHOLESTEROL_LDL",
    "CHOLESTEROL_HDL",
    "BMI",
    "WEIGHT",
    "TEMPERATURE",
    "RESPIRATORY_RATE",
  ];

  const periods = [
    "LAST_24_HOURS",
    "LAST_7_DAYS",
    "LAST_30_DAYS",
    "LAST_3_MONTHS",
    "LAST_6_MONTHS",
    "LAST_YEAR",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Health Trend</CardTitle>
        <CardDescription>
          Analyze and record health metric trends for patients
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

            {/* Metric */}
            <div className="space-y-2">
              <Label htmlFor="metric">Metric *</Label>
              <Select
                value={formData.metric}
                onValueChange={(value) => handleSelectChange("metric", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select metric" />
                </SelectTrigger>
                <SelectContent>
                  {metrics.map((metric) => (
                    <SelectItem key={metric} value={metric}>
                      {metric.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Trend Direction */}
            <div className="space-y-2">
              <Label htmlFor="trend">Trend Direction *</Label>
              <Select
                value={formData.trend}
                onValueChange={(value: "IMPROVING" | "DECLINING" | "STABLE") =>
                  handleSelectChange("trend", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select trend" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IMPROVING">Improving</SelectItem>
                  <SelectItem value="DECLINING">Declining</SelectItem>
                  <SelectItem value="STABLE">Stable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Period */}
            <div className="space-y-2">
              <Label htmlFor="period">Analysis Period *</Label>
              <Select
                value={formData.period}
                onValueChange={(value) => handleSelectChange("period", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  {periods.map((period) => (
                    <SelectItem key={period} value={period}>
                      {period.replace(/_/g, " ").toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Current Value */}
            <div className="space-y-2">
              <Label htmlFor="currentValue">Current Value *</Label>
              <Input
                id="currentValue"
                name="currentValue"
                type="number"
                step="0.1"
                value={formData.currentValue}
                onChange={handleChange}
                required
                placeholder="Enter current value"
              />
            </div>

            {/* Previous Value */}
            <div className="space-y-2">
              <Label htmlFor="previousValue">Previous Value *</Label>
              <Input
                id="previousValue"
                name="previousValue"
                type="number"
                step="0.1"
                value={formData.previousValue}
                onChange={handleChange}
                required
                placeholder="Enter previous value"
              />
            </div>
          </div>

          {/* Change Percentage */}
          <div className="space-y-2">
            <Label htmlFor="changePercentage">
              Change Percentage ({formData.changePercentage}%)
            </Label>
            <Input
              id="changePercentage"
              name="changePercentage"
              type="number"
              step="0.1"
              value={formData.changePercentage}
              onChange={handleChange}
              placeholder="Enter change percentage (auto-calculated if 0)"
            />
            <p className="text-xs text-muted-foreground">
              Leave as 0 to auto-calculate based on current and previous values
            </p>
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
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-2">
            <Label htmlFor="summary">Trend Summary *</Label>
            <Textarea
              id="summary"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Provide a detailed summary of the trend analysis..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button type="submit">Create Health Trend</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
