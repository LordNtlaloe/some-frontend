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
  Shield,
  Calendar,
  FileText,
  Globe,
  Monitor,
  Activity,
} from "lucide-react";

interface AuditLog {
  id: string;
  action: string;
  userId?: string;
  userRole?: string;
  resource?: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

export default function AuditLogDetailPage() {
  const [auditLog, setAuditLog] = useState<AuditLog | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    if (params.id) {
      fetchAuditLog();
    }
  }, [params.id]);

  const fetchAuditLog = async () => {
    try {
      const response = await fetch(`/api/audits/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setAuditLog(data);
      } else {
        router.push("/audits");
      }
    } catch (error) {
      console.error("Error fetching audit log:", error);
      router.push("/audits");
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes("CREATE") || action.includes("REGISTER")) {
      return "bg-green-100 text-green-800 border-green-200";
    } else if (action.includes("UPDATE") || action.includes("EDIT")) {
      return "bg-blue-100 text-blue-800 border-blue-200";
    } else if (action.includes("DELETE") || action.includes("REMOVE")) {
      return "bg-red-100 text-red-800 border-red-200";
    } else if (action.includes("LOGIN") || action.includes("ACCESS")) {
      return "bg-purple-100 text-purple-800 border-purple-200";
    } else {
      return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
      full: date.toLocaleString(),
    };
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

  if (!auditLog) {
    return null;
  }

  const { date, time, full } = formatDateTime(auditLog.createdAt);

  return (
    <div className="flex min-h-screen">
      <main className="flex-1 p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/audits">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Audit Log Details
            </h1>
            <p className="text-gray-600">
              Detailed information about this system activity
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Action Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>Action Information</CardTitle>
                <CardDescription>
                  Details about the performed action
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">
                      Action
                    </div>
                    <div className="text-lg font-semibold mt-1">
                      {auditLog.action}
                    </div>
                  </div>
                  <Badge
                    className={`${getActionColor(
                      auditLog.action
                    )} text-lg py-2`}
                  >
                    {auditLog.action}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Resource</Label>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {auditLog.resource || "Not specified"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Resource ID</Label>
                    <div className="p-3 border rounded-lg">
                      <code className="text-sm bg-muted px-2 py-1 rounded break-all">
                        {auditLog.resourceId || "N/A"}
                      </code>
                    </div>
                  </div>
                </div>

                {auditLog.details && (
                  <div className="space-y-2">
                    <Label>Additional Details</Label>
                    <div className="p-3 border rounded-lg bg-muted/50">
                      <p className="text-sm whitespace-pre-wrap">
                        {auditLog.details}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Technical Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>Technical Information</CardTitle>
                <CardDescription>System and network details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>IP Address</Label>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <code className="text-sm">
                        {auditLog.ipAddress || "Not recorded"}
                      </code>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Timestamp</Label>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-sm font-medium">{date}</div>
                        <div className="text-xs text-muted-foreground">
                          {time}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {auditLog.userAgent && (
                  <div className="space-y-2">
                    <Label>User Agent</Label>
                    <div className="flex items-start gap-2 p-3 border rounded-lg">
                      <Monitor className="h-4 w-4 text-muted-foreground mt-1" />
                      <code className="text-xs bg-muted px-2 py-1 rounded break-all">
                        {auditLog.userAgent}
                      </code>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* User Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>User Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {auditLog.userId ? (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium">User ID</div>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {auditLog.userId.slice(0, 8)}...
                        </code>
                      </div>
                    </div>

                    {auditLog.userRole && (
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <Badge variant="outline">{auditLog.userRole}</Badge>
                      </div>
                    )}

                    <Link
                      href={`/audits/user/${auditLog.userId}`}
                      className="w-full"
                    >
                      <Button variant="outline" className="w-full">
                        <Activity className="h-4 w-4 mr-2" />
                        View User Activity
                      </Button>
                    </Link>

                    <Link href={`/users/${auditLog.userId}`} className="w-full">
                      <Button variant="outline" className="w-full">
                        <User className="h-4 w-4 mr-2" />
                        View User Profile
                      </Button>
                    </Link>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <User className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No user information
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Log Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>Log Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Log ID:</span>
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      {auditLog.id.slice(0, 8)}...
                    </code>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created:</span>
                    <span className="font-medium">{full}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Has Resource:</span>
                    <Badge
                      variant={auditLog.resource ? "default" : "secondary"}
                    >
                      {auditLog.resource ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Has Details:</span>
                    <Badge variant={auditLog.details ? "default" : "secondary"}>
                      {auditLog.details ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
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
