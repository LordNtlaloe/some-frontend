"use client"
import { useState } from "react";
import { Patient } from "@/types/patients";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface PatientMedicalHistoryProps {
  patient: Patient;
  onUpdate: () => void;
}

export default function PatientMedicalHistory({
  patient,
  onUpdate,
}: PatientMedicalHistoryProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    medicalHistory: patient.medicalHistory || "",
    allergies: patient.allergies || "",
    chronicConditions: patient.chronicConditions || "",
  });

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/patients/${patient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });

      if (response.ok) {
        setIsEditing(false);
        onUpdate(); // Refresh patient data
      }
    } catch (error) {
      console.error("Error updating medical history:", error);
    }
  };

  const handleCancel = () => {
    setEditData({
      medicalHistory: patient.medicalHistory || "",
      allergies: patient.allergies || "",
      chronicConditions: patient.chronicConditions || "",
    });
    setIsEditing(false);
  };

  const handleChange = (field: string, value: string) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const MedicalHistoryCard = ({
    title,
    content,
    field,
  }: {
    title: string;
    content: string;
    field: string;
  }) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex justify-between items-center">
          {title}
          {isEditing && (
            <Badge variant="outline" className="text-xs">
              Editing
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-3">
            <Label htmlFor={field}>{title}</Label>
            <Textarea
              id={field}
              value={editData[field as keyof typeof editData]}
              onChange={(e) => handleChange(field, e.target.value)}
              placeholder={`Enter ${title.toLowerCase()}...`}
              rows={4}
            />
          </div>
        ) : content ? (
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            No information provided
          </p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Medical History</h2>
          <p className="text-muted-foreground">
            Comprehensive medical records and patient history
          </p>
        </div>
        <div className="flex space-x-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Changes</Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              Edit Medical History
            </Button>
          )}
        </div>
      </div>

      {/* Medical History Sections */}
      <div className="space-y-6">
        <MedicalHistoryCard
          title="Medical History"
          content={patient.medicalHistory || ""}
          field="medicalHistory"
        />

        <MedicalHistoryCard
          title="Allergies"
          content={patient.allergies || ""}
          field="allergies"
        />

        <MedicalHistoryCard
          title="Chronic Conditions"
          content={patient.chronicConditions || ""}
          field="chronicConditions"
        />
      </div>

      {/* Additional Medical Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Demographic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Age</span>
              <span className="text-sm">{patient.age} years</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Gender</span>
              <span className="text-sm">{patient.gender}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Date of Birth</span>
              <span className="text-sm">
                {new Date(patient.dateOfBirth).toLocaleDateString()}
              </span>
            </div>
            {patient.bloodType && (
              <div className="flex justify-between">
                <span className="text-sm font-medium">Blood Type</span>
                <Badge variant="outline">{patient.bloodType}</Badge>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm font-medium mb-1">Primary Contact</div>
              <div className="text-sm">{patient.contactInfo}</div>
            </div>
            {patient.address && (
              <div>
                <div className="text-sm font-medium mb-1">Address</div>
                <div className="text-sm">{patient.address}</div>
              </div>
            )}
            {patient.emergencyContact && (
              <div>
                <div className="text-sm font-medium mb-1">
                  Emergency Contact
                </div>
                <div className="text-sm">{patient.emergencyContact}</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Medical Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {patient.visits?.length || 0}
              </div>
              <div className="text-sm text-blue-600">Total Visits</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {patient.healthAlerts?.filter((alert) => !alert.isResolved)
                  .length || 0}
              </div>
              <div className="text-sm text-green-600">Active Alerts</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {patient.visits?.reduce(
                  (acc, visit) => acc + (visit.labResults?.length || 0),
                  0
                ) || 0}
              </div>
              <div className="text-sm text-purple-600">Lab Tests</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {patient.visits?.reduce(
                  (acc, visit) => acc + (visit.diagnoses?.length || 0),
                  0
                ) || 0}
              </div>
              <div className="text-sm text-orange-600">Diagnoses</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Last Updated */}
      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Last updated: {new Date(patient.updatedAt).toLocaleDateString()} at{" "}
          {new Date(patient.updatedAt).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}
