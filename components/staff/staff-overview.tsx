// components/staff/staff-overview.tsx
import { Staff } from "@/types/staff";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StaffOverviewProps {
  staff: Staff;
}

export default function StaffOverview({ staff }: StaffOverviewProps) {
  const stats = [
    {
      label: "Total Visits",
      value: staff._count?.assignedVisits || 0,
      color: "bg-blue-500",
    },
    {
      label: "Active Status",
      value: staff.isActive ? "Active" : "Inactive",
      color: staff.isActive ? "bg-green-500" : "bg-gray-500",
    },
    {
      label: "Department",
      value: staff.department,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6 text-center">
              {typeof stat.value === "number" ? (
                <>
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
                </>
              ) : (
                <>
                  <div
                    className={`w-12 h-12 ${stat.color} rounded-full flex items-center justify-center mx-auto mb-2`}
                  >
                    <span className="text-white font-bold text-sm text-center leading-tight">
                      {stat.value
                        .split(" ")
                        .map((word) => word[0])
                        .join("")}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="text-sm font-bold mt-1">{stat.value}</p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Full Name
              </dt>
              <dd className="text-sm">
                {staff.firstName} {staff.lastName}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Department
              </dt>
              <dd className="text-sm">
                <Badge variant="outline">{staff.department}</Badge>
              </dd>
            </div>
            {staff.specialization && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Specialization
                </dt>
                <dd className="text-sm">{staff.specialization}</dd>
              </div>
            )}
            {staff.licenseNumber && (
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  License Number
                </dt>
                <dd className="text-sm font-mono">{staff.licenseNumber}</dd>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Contact Info
              </dt>
              <dd className="text-sm">{staff.contactInfo}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                User Account
              </dt>
              <dd className="text-sm">{staff.user.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Role
              </dt>
              <dd className="text-sm">
                <Badge variant="secondary">{staff.user.role}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Status
              </dt>
              <dd className="text-sm">
                <Badge variant={staff.isActive ? "default" : "secondary"}>
                  {staff.isActive ? "Active" : "Inactive"}
                </Badge>
              </dd>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activity</CardTitle>
          <CardDescription>
            Latest assigned visits and activities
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
              No recent visits assigned
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
