// components/patients/patient-visits.tsx
import { Visit } from "@/types/patients";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PatientVisitsProps {
  visits: Visit[];
}

export default function PatientVisits({ visits }: PatientVisitsProps) {
  if (!visits || visits.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          No visit records found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {visits.map((visit) => (
        <Card key={visit.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">
                  {new Date(visit.date).toLocaleDateString()}
                </CardTitle>
                <CardDescription>{visit.visitType}</CardDescription>
              </div>
              <Badge variant="outline">Visit</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Vital Signs */}
            {visit.vitalSigns && visit.vitalSigns.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2">Vital Signs</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  {visit.vitalSigns.map((vital, index) => (
                    <div key={index} className="bg-muted p-2 rounded">
                      <div className="font-medium">{vital.bloodPressure}</div>
                      <div className="text-xs text-muted-foreground">BP</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Diagnoses */}
            {visit.diagnoses && visit.diagnoses.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2">Diagnoses</h4>
                <div className="flex flex-wrap gap-1">
                  {visit.diagnoses.map((diagnosis, index) => (
                    <Badge key={index} variant="secondary">
                      {diagnosis.condition}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Treatments */}
            {visit.treatments && visit.treatments.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2">Treatments</h4>
                <div className="space-y-1">
                  {visit.treatments.map((treatment, index) => (
                    <div key={index} className="text-sm">
                      {treatment.name} - {treatment.dosage}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
