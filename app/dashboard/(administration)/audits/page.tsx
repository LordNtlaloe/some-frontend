"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreHorizontal,
  User,
  Calendar,
  Filter,
  Eye,
  Trash2,
  FileText,
  Shield,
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

export default function AuditsPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (actionFilter) queryParams.append("action", actionFilter);
      if (resourceFilter) queryParams.append("resource", resourceFilter);
      if (dateRange.startDate)
        queryParams.append("startDate", dateRange.startDate);
      if (dateRange.endDate) queryParams.append("endDate", dateRange.endDate);

      const response = await fetch(`/api/audits?${queryParams}`);
      const data = await response.json();

      if (response.ok) {
        setAuditLogs(data.auditLogs);
      }
    } catch (error) {
      console.error("Error fetching audit logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAuditLog = async (logId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this audit log? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/audits/${logId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setAuditLogs(auditLogs.filter((log) => log.id !== logId));
      } else {
        alert("Failed to delete audit log");
      }
    } catch (error) {
      console.error("Error deleting audit log:", error);
      alert("Error deleting audit log");
    }
  };

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.resource &&
        log.resource.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.userRole &&
        log.userRole.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (log.details &&
        log.details.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const actions = Array.from(new Set(auditLogs.map((log) => log.action)));
  const resources = Array.from(
    new Set(auditLogs.map((log) => log.resource).filter(Boolean))
  );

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
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
            <p className="text-gray-600">System activity and security logs</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search actions, resources, or details..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <option value="">All Actions</option>
                  {actions.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>

                <select
                  value={resourceFilter}
                  onChange={(e) => setResourceFilter(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <option value="">All Resources</option>
                  {resources.map((resource) => (
                    <option key={resource} value={resource}>
                      {resource}
                    </option>
                  ))}
                </select>

                <Input
                  type="date"
                  placeholder="Start Date"
                  value={dateRange.startDate}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, startDate: e.target.value })
                  }
                />

                <Input
                  type="date"
                  placeholder="End Date"
                  value={dateRange.endDate}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, endDate: e.target.value })
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={fetchAuditLogs}>
                  <Filter className="h-4 w-4 mr-2" />
                  Apply Filters
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setActionFilter("");
                    setResourceFilter("");
                    setDateRange({ startDate: "", endDate: "" });
                    setSearchTerm("");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>User / Role</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => {
                  const { date, time } = formatDateTime(log.createdAt);
                  return (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Badge className={getActionColor(log.action)}>
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {log.userId && (
                            <div className="flex items-center gap-2">
                              <User className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm font-medium">
                                {log.userId.slice(0, 8)}...
                              </span>
                            </div>
                          )}
                          {log.userRole && (
                            <Badge variant="outline" className="text-xs">
                              <Shield className="h-2 w-2 mr-1" />
                              {log.userRole}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {log.resource && (
                            <span className="text-sm font-medium">
                              {log.resource}
                            </span>
                          )}
                          {log.resourceId && (
                            <div className="text-xs text-muted-foreground">
                              ID: {log.resourceId.slice(0, 8)}...
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px]">
                          <p className="text-sm truncate" title={log.details}>
                            {log.details || "No details"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {log.ipAddress || "N/A"}
                        </code>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{date}</div>
                          <div className="text-xs text-muted-foreground">
                            {time}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link href={`/audits/${log.id}`}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            {log.userId && (
                              <DropdownMenuItem asChild>
                                <Link href={`/audits/user/${log.userId}`}>
                                  <Activity className="h-4 w-4 mr-2" />
                                  User Activity
                                </Link>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => handleDeleteAuditLog(log.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Log
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {filteredLogs.length === 0 && (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">
                  No audit logs found
                </h3>
                <p className="text-gray-500 mt-1">
                  {searchTerm ||
                  actionFilter ||
                  resourceFilter ||
                  dateRange.startDate ||
                  dateRange.endDate
                    ? "Try adjusting your search or filters"
                    : "No audit logs recorded yet"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
