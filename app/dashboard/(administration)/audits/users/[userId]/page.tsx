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
  Shield,
  Calendar,
  Activity,
  FileText,
} from "lucide-react";

interface UserActivity {
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
  activities: Array<{
    id: string;
    action: string;
    resource?: string;
    resourceId?: string;
    details?: string;
    ipAddress?: string;
    createdAt: string;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function UserActivityPage() {
  const [userActivity, setUserActivity] = useState<UserActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    if (params.userId) {
      fetchUserActivity();
    }
  }, [params.userId]);

  const fetchUserActivity = async () => {
    try {
      const response = await fetch(`/api/audits/user/${params.userId}`);
      if (response.ok) {
        const data = await response.json();
        setUserActivity(data);
      } else {
        router.push("/audits");
      }
    } catch (error) {
      console.error("Error fetching user activity:", error);
      router.push("/audits");
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes("CREATE") || action.includes("REGISTER")) {
      return "bg-green-100 text-green-800";
    } else if (action.includes("UPDATE") || action.includes("EDIT")) {
      return "bg-blue-100 text-blue-800";
    } else if (action.includes("DELETE") || action.includes("REMOVE")) {
      return "bg-red-100 text-red-800";
    } else if (action.includes("LOGIN") || action.includes("ACCESS")) {
      return "bg-purple-100 text-purple-800";
    } else {
      return "bg-gray-100 text-gray-800";
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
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

  if (!userActivity) {
    return null;
  }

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
            <h1 className="text-3xl font-bold text-gray-900">User Activity</h1>
            <p className="text-gray-600">Activity logs for specific user</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* User Information */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>User Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium">
                      {userActivity.user.name || "No name"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {userActivity.user.email}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">User ID:</span>
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      {userActivity.user.id.slice(0, 8)}...
                    </code>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Role:</span>
                    <Badge variant="outline">
                      <Shield className="h-3 w-3 mr-1" />
                      {userActivity.user.role}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Total Activities:
                    </span>
                    <span className="font-medium">
                      {userActivity.pagination.total}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Link
                    href={`/users/${userActivity.user.id}`}
                    className="w-full"
                  >
                    <Button variant="outline" className="w-full">
                      <User className="h-4 w-4 mr-2" />
                      View User Profile
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Logs */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Activity Logs</CardTitle>
                <CardDescription>
                  Recent activities performed by this user
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {userActivity.activities.map((activity) => {
                    const { date, time } = formatDateTime(activity.createdAt);
                    return (
                      <div
                        key={activity.id}
                        className="flex items-start gap-4 p-4 border rounded-lg"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 mt-1">
                          <Activity className="h-4 w-4 text-blue-600" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getActionColor(activity.action)}>
                              {activity.action}
                            </Badge>
                            {activity.resource && (
                              <span className="text-sm font-medium text-muted-foreground">
                                on {activity.resource}
                              </span>
                            )}
                          </div>

                          {activity.details && (
                            <p className="text-sm text-muted-foreground mb-2">
                              {activity.details}
                            </p>
                          )}

                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {date} at {time}
                              </span>
                            </div>
                            {activity.ipAddress && (
                              <code className="bg-muted px-2 py-1 rounded">
                                IP: {activity.ipAddress}
                              </code>
                            )}
                            {activity.resourceId && (
                              <span>
                                Resource ID: {activity.resourceId.slice(0, 8)}
                                ...
                              </span>
                            )}
                          </div>
                        </div>

                        <Link href={`/audits/${activity.id}`}>
                          <Button variant="outline" size="sm">
                            <FileText className="h-4 w-4 mr-2" />
                            Details
                          </Button>
                        </Link>
                      </div>
                    );
                  })}
                </div>

                {userActivity.activities.length === 0 && (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">
                      No activities found
                    </h3>
                    <p className="text-gray-500 mt-1">
                      This user hasn&apos;t performed any recorded activities
                      yet.
                    </p>
                  </div>
                )}

                {/* Pagination */}
                {userActivity.pagination.pages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t mt-6">
                    <div className="text-sm text-muted-foreground">
                      Showing page {userActivity.pagination.page} of{" "}
                      {userActivity.pagination.pages}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={userActivity.pagination.page === 1}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={
                          userActivity.pagination.page ===
                          userActivity.pagination.pages
                        }
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
