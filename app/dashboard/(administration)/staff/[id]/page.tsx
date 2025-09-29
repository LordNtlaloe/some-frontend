"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Briefcase,
  FileText,
  Calendar,
  Edit,
} from "lucide-react";

interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  department: string;
  specialization?: string;
  licenseNumber?: string;
  contactInfo: string;
  isActive: boolean;
  user: {
    email: string;
    name: string;
    role: string;
    isVerified: boolean;
  };
  assignedVisits: Array<{
    id: string;
    date: string;
    visitType: string;
    patient: {
      firstName: string;
      lastName: string;
    };
  }>;
}

export default function StaffDetailPage() {
  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    if (params.id) {
      fetchStaff();
    }
  }, [params.id]);

  const fetchStaff = async () => {
    try {
      const response = await fetch(`/api/staff/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setStaff(data);
      } else {
        router.push("/staff");
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
      router.push("/staff");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <main className="flex-1 p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!staff) {
    return null;
  }

  return (
    <div className="flex min-h-screen">
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/staff">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {staff.firstName} {staff.lastName}
              </h1>
              <p className="text-gray-600">Staff Member Details</p>
            </div>
          </div>
          <Link href={`/staff/${staff.id}/edit`}>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>
                  Basic details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">First Name</Label>
                    <p className="text-sm">{staff.firstName}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Last Name</Label>
                    <p className="text-sm">{staff.lastName}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Email</Label>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm">{staff.user.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Contact Info</Label>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm">{staff.contactInfo}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>Professional Information</CardTitle>
                <CardDescription>
                  Department and specialization details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Department</Label>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm">{staff.department}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Specialization
                    </Label>
                    <p className="text-sm">
                      {staff.specialization || "Not specified"}
                    </p>
                  </div>
                </div>

                {staff.licenseNumber && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      License Number
                    </Label>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm">{staff.licenseNumber}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Visits Card */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Visits</CardTitle>
                <CardDescription>
                  Latest patient visits assigned to this staff member
                </CardDescription>
              </CardHeader>
              <CardContent>
                {staff.assignedVisits.length > 0 ? (
                  <div className="space-y-3">
                    {staff.assignedVisits.map((visit) => (
                      <div
                        key={visit.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {visit.patient.firstName} {visit.patient.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {visit.visitType.toLowerCase()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {new Date(visit.date).toLocaleDateString()}
                          </p>
                          <Badge variant="outline" className="mt-1">
                            {visit.visitType}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No recent visits</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge
                  variant={staff.isActive ? "default" : "secondary"}
                  className="text-sm"
                >
                  {staff.isActive ? "Active" : "Inactive"}
                </Badge>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">User Role:</span>
                    <span className="font-medium">{staff.user.role}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Email Verified:
                    </span>
                    <Badge
                      variant={staff.user.isVerified ? "default" : "secondary"}
                    >
                      {staff.user.isVerified ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href={`/staff/${staff.id}/edit`} className="w-full">
                  <Button variant="outline" className="w-full justify-start">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </Link>
                <Link href={`/visits?staffId=${staff.id}`} className="w-full">
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="h-4 w-4 mr-2" />
                    View All Visits
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

// Label component for the detail page
function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
    >
      {children}
    </label>
  );
}
