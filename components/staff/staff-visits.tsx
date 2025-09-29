// components/staff/staff-visits.tsx
import { AssignedVisit } from "@/types/staff";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StaffVisitsProps {
  visits: AssignedVisit[];
}

export default function StaffVisits({ visits }: StaffVisitsProps) {
  if (!visits || visits.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          No assigned visits found
        </CardContent>
      </Card>
    );
  }

  const getVisitTypeColor = (visitType: string) => {
    const colors: { [key: string]: string } = {
      Consultation: "bg-blue-100 text-blue-800",
      "Follow-up": "bg-green-100 text-green-800",
      Emergency: "bg-red-100 text-red-800",
      Routine: "bg-gray-100 text-gray-800",
      Surgery: "bg-purple-100 text-purple-800",
    };
    return colors[visitType] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-4">
      {visits.map((visit) => (
        <Card key={visit.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">
                  {visit.patient.firstName} {visit.patient.lastName}
                </CardTitle>
                <CardDescription>
                  {new Date(visit.date).toLocaleDateString()} at{" "}
                  {new Date(visit.date).toLocaleTimeString()}
                </CardDescription>
              </div>
              <Badge className={getVisitTypeColor(visit.visitType)}>
                {visit.visitType}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Patient:</span>{" "}
                {visit.patient.firstName} {visit.patient.lastName}
              </div>
              <div className="text-right">
                <span className="font-medium">Date:</span>{" "}
                {new Date(visit.date).toLocaleDateString()}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
