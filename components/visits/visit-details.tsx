// components/visit-detail.tsx
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  User,
  ArrowLeft,
  Stethoscope,
  FileText,
  Pill,
  Activity,
  ClipboardList,
} from "lucide-react";
import { Visit, VisitType } from "@/types/visits";

interface VisitDetailProps {
  visit: Visit;
  onEdit: () => void;
  onBack: () => void;
  getVisitTypeColor: (type: VisitType) => string;
}

export default function VisitDetail({
  visit,
  onEdit,
  onBack,
  getVisitTypeColor,
}: VisitDetailProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderSection = (
    title: string,
    content: string | undefined,
    icon: React.ReactNode
  ) => {
    if (!content) return null;

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-semibold">{title}</h3>
        </div>
        <div className="p-4 bg-muted/50 rounded-lg whitespace-pre-wrap">
          {content}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Visit Details</h1>
            <p className="text-muted-foreground">{formatDate(visit.date)}</p>
          </div>
        </div>
        <Button onClick={onEdit}>Edit Visit</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Patient and Visit Info */}
          <Card>
            <CardHeader>
              <CardTitle>Visit Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">
                    Patient
                  </h4>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span className="font-medium">
                      {visit.patient.firstName} {visit.patient.lastName}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {visit.patient.age && `${visit.patient.age} years`}
                    {visit.patient.gender && ` • ${visit.patient.gender}`}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">
                    Visit Type
                  </h4>
                  <Badge className={getVisitTypeColor(visit.visitType)}>
                    {visit.visitType.replace("_", " ")}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">
                    Date & Time
                  </h4>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(visit.date)}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">
                    Follow-up
                  </h4>
                  <Badge
                    variant={visit.followUpRequired ? "default" : "outline"}
                  >
                    {visit.followUpRequired
                      ? `Due: ${
                          visit.followUpDate
                            ? formatDate(visit.followUpDate)
                            : "N/A"
                        }`
                      : "Not required"}
                  </Badge>
                </div>
              </div>

              {visit.assignedStaff && (
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">
                    Assigned Staff
                  </h4>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4" />
                    <span>
                      {visit.assignedStaff.firstName}{" "}
                      {visit.assignedStaff.lastName}
                      {visit.assignedStaff.department &&
                        ` (${visit.assignedStaff.department})`}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chief Complaint */}
          {visit.chiefComplaint && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Chief Complaint
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{visit.chiefComplaint}</p>
              </CardContent>
            </Card>
          )}

          {/* SOAP Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                SOAP Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {renderSection(
                "Subjective (S)",
                visit.subjective,
                <FileText className="h-4 w-4" />
              )}
              {renderSection(
                "Objective (O)",
                visit.objective,
                <ClipboardList className="h-4 w-4" />
              )}
              {renderSection(
                "Assessment (A)",
                visit.assessment,
                <Stethoscope className="h-4 w-4" />
              )}
              {renderSection(
                "Plan (P)",
                visit.plan,
                <Pill className="h-4 w-4" />
              )}

              {!visit.subjective &&
                !visit.objective &&
                !visit.assessment &&
                !visit.plan && (
                  <div className="text-center py-8 text-muted-foreground">
                    No SOAP notes recorded for this visit.
                  </div>
                )}
            </CardContent>
          </Card>

          {/* Additional Notes */}
          {visit.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Additional Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-muted/50 rounded-lg whitespace-pre-wrap">
                  {visit.notes}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - 1/3 width */}
        <div className="space-y-6">
          {/* Medical Data Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Medical Data</CardTitle>
              <CardDescription>Associated medical records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Vital Signs */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Vital Signs</h4>
                  <Badge variant="outline">{visit.vitalSigns.length}</Badge>
                </div>
                {visit.vitalSigns.length > 0 ? (
                  <div className="space-y-2 text-sm">
                    {visit.vitalSigns.map((vital, index) => (
                      <div key={vital.id} className="p-2 bg-muted/30 rounded">
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          {vital.bloodPressure && (
                            <span>BP: {vital.bloodPressure}</span>
                          )}
                          {vital.heartRate && (
                            <span>HR: {vital.heartRate}</span>
                          )}
                          {vital.temperature && (
                            <span>Temp: {vital.temperature}°C</span>
                          )}
                          {vital.oxygenSaturation && (
                            <span>SpO₂: {vital.oxygenSaturation}%</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No vital signs recorded
                  </p>
                )}
              </div>

              <Separator />

              {/* Diagnoses */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Diagnoses</h4>
                  <Badge variant="outline">{visit.diagnoses.length}</Badge>
                </div>
                {visit.diagnoses.length > 0 ? (
                  <div className="space-y-1">
                    {visit.diagnoses.map((diagnosis) => (
                      <div
                        key={diagnosis.id}
                        className="text-sm p-2 bg-muted/30 rounded"
                      >
                        {diagnosis.code && (
                          <span className="font-mono mr-2">
                            {diagnosis.code}
                          </span>
                        )}
                        {diagnosis.description}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No diagnoses recorded
                  </p>
                )}
              </div>

              <Separator />

              {/* Prescriptions */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Prescriptions</h4>
                  <Badge variant="outline">{visit.prescriptions.length}</Badge>
                </div>
                {visit.prescriptions.length > 0 ? (
                  <div className="space-y-2">
                    {visit.prescriptions.map((prescription) => (
                      <div
                        key={prescription.id}
                        className="text-sm p-2 bg-muted/30 rounded"
                      >
                        <div className="font-medium">
                          {prescription.medication}
                        </div>
                        <div className="text-muted-foreground">
                          {prescription.dosage && (
                            <span>{prescription.dosage}</span>
                          )}
                          {prescription.frequency && (
                            <span> • {prescription.frequency}</span>
                          )}
                          {prescription.duration && (
                            <span> • {prescription.duration}</span>
                          )}
                        </div>
                        {prescription.instructions && (
                          <div className="text-xs mt-1">
                            {prescription.instructions}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No prescriptions
                  </p>
                )}
              </div>

              <Separator />

              {/* Treatments */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Treatments</h4>
                  <Badge variant="outline">{visit.treatments.length}</Badge>
                </div>
                {visit.treatments.length > 0 ? (
                  <div className="space-y-1">
                    {visit.treatments.map((treatment) => (
                      <div
                        key={treatment.id}
                        className="text-sm p-2 bg-muted/30 rounded"
                      >
                        <div className="font-medium">{treatment.name}</div>
                        {treatment.description && (
                          <div className="text-muted-foreground">
                            {treatment.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No treatments recorded
                  </p>
                )}
              </div>

              <Separator />

              {/* Lab Results */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Lab Results</h4>
                  <Badge variant="outline">{visit.labResults.length}</Badge>
                </div>
                {visit.labResults.length > 0 ? (
                  <div className="space-y-2">
                    {visit.labResults.map((lab) => (
                      <div
                        key={lab.id}
                        className="text-sm p-2 bg-muted/30 rounded"
                      >
                        <div className="font-medium">{lab.testName}</div>
                        <div className="text-muted-foreground">
                          {lab.result} {lab.units && <span>{lab.units}</span>}
                          {lab.normalRange && (
                            <span> (Normal: {lab.normalRange})</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No lab results
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onEdit}
              >
                <FileText className="mr-2 h-4 w-4" />
                Edit Visit
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to List
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
