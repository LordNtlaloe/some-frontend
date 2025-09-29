// components/patients/patient-overview.tsx
import { Patient } from "@/types/patients";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PatientOverviewProps {
  patient: Patient;
}

export default function PatientOverview({ patient }: PatientOverviewProps) {
  const stats = [
    {
      label: "Total Visits",
      value: patient.visits?.length || 0,
      color: "bg-blue-500",
    },
    {
      label: "Active Alerts",
      value: patient.healthAlerts?.length || 0,
      color: patient.healthAlerts?.length ? "bg-red-500" : "bg-green-500",
    },
    {
      label: "Lab Results",
      value:
        patient.visits?.reduce(
          (acc, visit) => acc + (visit.labResults?.length || 0),
          0
        ) || 0,
      color: "bg-purple-500",
    },
    {
      label: "Diagnoses",
      value:
        patient.visits?.reduce(
          (acc, visit) => acc + (visit.diagnoses?.length || 0),
          0
        ) || 0,
      color: "bg-orange-500",
    },
  ];

  const lastVisit = patient.visits?.[0];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4 text-center">
              <div
                className={`w-12 h-12 ${stat.color} rounded-full flex items-center justify-center mx-auto mb-2`}
              >
                <span className="text-white font-bold text-lg">
                  {stat.value}
                </span>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Phone/Email
              </dt>
              <dd className="text-sm">{patient.contactInfo}</dd>
            </div>
            {patient.address && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Address
                </dt>
                <dd className="text-sm">{patient.address}</dd>
              </div>
            )}
            {patient.emergencyContact && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Emergency Contact
                </dt>
                <dd className="text-sm">{patient.emergencyContact}</dd>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Medical Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Medical Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {patient.bloodType && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Blood Type
                </dt>
                <dd className="text-sm">{patient.bloodType}</dd>
              </div>
            )}
            {patient.allergies && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Allergies
                </dt>
                <dd className="text-sm">{patient.allergies}</dd>
              </div>
            )}
            {patient.chronicConditions && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Chronic Conditions
                </dt>
                <dd className="text-sm">{patient.chronicConditions}</dd>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Last Visit Summary */}
      {lastVisit && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Last Visit</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Date:</span>{" "}
              {new Date(lastVisit.date).toLocaleDateString()}
            </p>
            {lastVisit.visitType && (
              <p className="text-sm">
                <span className="font-medium">Type:</span> {lastVisit.visitType}
              </p>
            )}
            {lastVisit.diagnoses && lastVisit.diagnoses.length > 0 && (
              <div>
                <span className="font-medium text-sm">Diagnoses:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {lastVisit.diagnoses.map((diagnosis, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {diagnosis.condition}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
