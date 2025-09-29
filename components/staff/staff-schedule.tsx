// components/staff/staff-schedule.tsx
import { Staff } from "@/types/staff";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StaffScheduleProps {
  staff: Staff;
}

export default function StaffSchedule({ staff }: StaffScheduleProps) {
  // This would typically fetch schedule data from an API
  const scheduleData = [
    { day: "Monday", hours: "9:00 AM - 5:00 PM", type: "Regular" },
    { day: "Tuesday", hours: "9:00 AM - 5:00 PM", type: "Regular" },
    { day: "Wednesday", hours: "9:00 AM - 5:00 PM", type: "Regular" },
    { day: "Thursday", hours: "9:00 AM - 5:00 PM", type: "Regular" },
    { day: "Friday", hours: "9:00 AM - 5:00 PM", type: "Regular" },
    { day: "Saturday", hours: "Off", type: "Off" },
    { day: "Sunday", hours: "Off", type: "Off" },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>
            {staff.firstName}'s regular working hours
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {scheduleData.map((schedule, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <span className="font-medium">{schedule.day}</span>
                <span
                  className={
                    schedule.type === "Off"
                      ? "text-muted-foreground"
                      : "text-green-600"
                  }
                >
                  {schedule.hours}
                </span>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    schedule.type === "Regular"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {schedule.type}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
          <CardDescription>
            Scheduled visits for the next 7 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          {staff.assignedVisits && staff.assignedVisits.length > 0 ? (
            <div className="space-y-3">
              {staff.assignedVisits.slice(0, 5).map((visit) => (
                <div
                  key={visit.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {visit.patient.firstName} {visit.patient.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {visit.visitType}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {new Date(visit.date).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(visit.date).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No upcoming appointments scheduled
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
