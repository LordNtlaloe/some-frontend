// components/users/user-overview.tsx
import { User } from "@/types/users";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface UserOverviewProps {
  user: User;
}

export default function UserOverview({ user }: UserOverviewProps) {
  const stats = [
    {
      label: "Account Status",
      value: user.isVerified ? "Verified" : "Unverified",
      color: user.isVerified ? "bg-green-500" : "bg-yellow-500",
    },
    {
      label: "User Role",
      value: user.role,
      color: "bg-blue-500",
    },
    {
      label: "Member Since",
      value: new Date(user.createdAt).getFullYear(),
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
        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Email Address
              </dt>
              <dd className="text-sm">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Display Name
              </dt>
              <dd className="text-sm">{user.name || "Not set"}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                User Role
              </dt>
              <dd className="text-sm">
                <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Verification Status
              </dt>
              <dd className="text-sm">
                <Badge variant={user.isVerified ? "default" : "secondary"}>
                  {user.isVerified ? "Verified" : "Unverified"}
                </Badge>
              </dd>
            </div>
          </CardContent>
        </Card>

        {/* Account Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                User ID
              </dt>
              <dd className="font-mono text-xs">{user.id}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Created At
              </dt>
              <dd className="text-sm">
                {new Date(user.createdAt).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Last Updated
              </dt>
              <dd className="text-sm">
                {new Date(user.updatedAt).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">
                Profile Status
              </dt>
              <dd className="text-sm">
                <div className="flex space-x-2">
                  {user.patientProfile && (
                    <Badge variant="outline">Patient Profile</Badge>
                  )}
                  {user.staffProfile && (
                    <Badge variant="outline">Staff Profile</Badge>
                  )}
                  {!user.patientProfile && !user.staffProfile && (
                    <Badge variant="secondary">No Profiles</Badge>
                  )}
                </div>
              </dd>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getRoleColor(role: string) {
  const colors: { [key: string]: string } = {
    ADMIN: "bg-red-100 text-red-800",
    DOCTOR: "bg-blue-100 text-blue-800",
    NURSE: "bg-green-100 text-green-800",
    STAFF: "bg-purple-100 text-purple-800",
    PATIENT: "bg-orange-100 text-orange-800",
  };
  return colors[role] || "bg-gray-100 text-gray-800";
}
