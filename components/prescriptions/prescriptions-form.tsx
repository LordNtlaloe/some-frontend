// components/PrescriptionForm.tsx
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

interface PrescriptionFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export function PrescriptionForm({
  onSubmit,
  onCancel,
}: PrescriptionFormProps) {
  const [formData, setFormData] = useState({
    visitId: "",
    medication: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
    prescribedBy: "",
    isDispensed: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      visitId: "",
      medication: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: "",
      prescribedBy: "",
      isDispensed: false,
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Prescription</CardTitle>
        <CardDescription>
          Fill in the prescription details for the patient
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visit ID */}
            <div className="space-y-2">
              <Label htmlFor="visitId">Visit ID *</Label>
              <Input
                id="visitId"
                name="visitId"
                value={formData.visitId}
                onChange={handleChange}
                required
                placeholder="Enter visit ID"
              />
            </div>

            {/* Medication */}
            <div className="space-y-2">
              <Label htmlFor="medication">Medication *</Label>
              <Input
                id="medication"
                name="medication"
                value={formData.medication}
                onChange={handleChange}
                required
                placeholder="Enter medication name"
              />
            </div>

            {/* Dosage */}
            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage *</Label>
              <Input
                id="dosage"
                name="dosage"
                value={formData.dosage}
                onChange={handleChange}
                required
                placeholder="e.g., 500mg"
              />
            </div>

            {/* Frequency */}
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency *</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value) =>
                  handleSelectChange("frequency", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Once daily">Once daily</SelectItem>
                  <SelectItem value="Twice daily">Twice daily</SelectItem>
                  <SelectItem value="Three times daily">
                    Three times daily
                  </SelectItem>
                  <SelectItem value="Four times daily">
                    Four times daily
                  </SelectItem>
                  <SelectItem value="Every 4 hours">Every 4 hours</SelectItem>
                  <SelectItem value="Every 6 hours">Every 6 hours</SelectItem>
                  <SelectItem value="Every 8 hours">Every 8 hours</SelectItem>
                  <SelectItem value="Every 12 hours">Every 12 hours</SelectItem>
                  <SelectItem value="As needed">As needed</SelectItem>
                  <SelectItem value="At bedtime">At bedtime</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration">Duration *</Label>
              <Select
                value={formData.duration}
                onValueChange={(value) => handleSelectChange("duration", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1 day">1 day</SelectItem>
                  <SelectItem value="3 days">3 days</SelectItem>
                  <SelectItem value="5 days">5 days</SelectItem>
                  <SelectItem value="7 days">7 days</SelectItem>
                  <SelectItem value="10 days">10 days</SelectItem>
                  <SelectItem value="14 days">14 days</SelectItem>
                  <SelectItem value="30 days">30 days</SelectItem>
                  <SelectItem value="Until finished">Until finished</SelectItem>
                  <SelectItem value="As needed">As needed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Prescribed By */}
            <div className="space-y-2">
              <Label htmlFor="prescribedBy">Prescribed By</Label>
              <Input
                id="prescribedBy"
                name="prescribedBy"
                value={formData.prescribedBy}
                onChange={handleChange}
                placeholder="Enter prescriber name"
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Textarea
              id="instructions"
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              rows={3}
              placeholder="Enter special instructions for the patient..."
            />
          </div>

          {/* Dispensed Status */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isDispensed"
              checked={formData.isDispensed}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  isDispensed: checked as boolean,
                }))
              }
            />
            <Label htmlFor="isDispensed" className="text-sm font-normal">
              Mark as dispensed
            </Label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Create Prescription</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
