// components/HealthAlertsList.tsx
import { useState } from "react";
import {
  Search,
  Filter,
  Edit,
  Trash2,
  CheckCircle,
  Eye,
  User,
  Clock,
  Bell,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface HealthAlertsListProps {
  alerts: any[];
  loading: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
  onAcknowledge: (id: string, acknowledgedBy: string) => void;
  onResolve: (id: string) => void;
}

export function HealthAlertsList({
  alerts,
  loading,
  searchTerm,
  setSearchTerm,
  onUpdate,
  onDelete,
  onAcknowledge,
  onResolve,
}: HealthAlertsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedAlert, setSelectedAlert] = useState<any>(null);

  const startEditing = (alert: any) => {
    setEditingId(alert.id);
    setEditForm({
      type: alert.type,
      title: alert.title,
      message: alert.message,
      severity: alert.severity,
      relatedData: alert.relatedData,
    });
  };

  const saveEdit = async (id: string) => {
    await onUpdate(id, editForm);
    setEditingId(null);
    setEditForm({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleAcknowledge = async (id: string) => {
    const acknowledgedBy = "Current User"; // In real app, get from auth context
    await onAcknowledge(id, acknowledgedBy);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return "destructive";
      case "HIGH":
        return "destructive";
      case "MEDIUM":
        return "secondary";
      case "LOW":
        return "outline";
      default:
        return "outline";
    }
  };

  const getStatusColor = (alert: any) => {
    if (alert.isResolved) return "default";
    if (!alert.acknowledged) return "destructive";
    return "secondary";
  };

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.patient?.firstName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      alert.patient?.lastName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity =
      filterSeverity === "all" || alert.severity === filterSeverity;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "unacknowledged" &&
        !alert.acknowledged &&
        !alert.isResolved) ||
      (filterStatus === "acknowledged" &&
        alert.acknowledged &&
        !alert.isResolved) ||
      (filterStatus === "resolved" && alert.isResolved);

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading health alerts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Search by alert title or patient name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="text-muted-foreground w-4 h-4" />
          <Select value={filterSeverity} onValueChange={setFilterSeverity}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="CRITICAL">Critical</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="unacknowledged">Unacknowledged</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Alerts Grid */}
      {filteredAlerts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bell className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No alerts found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || filterSeverity !== "all" || filterStatus !== "all"
                ? "Try changing your search or filter criteria"
                : "No health alerts have been triggered yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredAlerts.map((alert) => (
            <Card
              key={alert.id}
              className={
                alert.severity === "CRITICAL" && !alert.isResolved
                  ? "border-l-4 border-l-red-500 bg-red-50/50"
                  : alert.severity === "HIGH" && !alert.isResolved
                  ? "border-l-4 border-l-orange-500 bg-orange-50/50"
                  : ""
              }
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {editingId === alert.id ? (
                            <Input
                              value={editForm.title}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  title: e.target.value,
                                })
                              }
                              className="w-64"
                            />
                          ) : (
                            alert.title
                          )}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                          <Badge variant={getStatusColor(alert)}>
                            {alert.isResolved
                              ? "Resolved"
                              : alert.acknowledged
                              ? "Acknowledged"
                              : "Unacknowledged"}
                          </Badge>
                          <Badge variant="outline">{alert.type}</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Alert Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label className="text-muted-foreground">Message</Label>
                        {editingId === alert.id ? (
                          <Textarea
                            value={editForm.message}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                message: e.target.value,
                              })
                            }
                            className="mt-1"
                            rows={2}
                          />
                        ) : (
                          <p className="font-medium mt-1">{alert.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div>
                          <Label className="text-muted-foreground">
                            Patient
                          </Label>
                          <p className="font-medium">
                            {alert.patient?.firstName} {alert.patient?.lastName}
                          </p>
                        </div>
                        {alert.relatedData && (
                          <div>
                            <Label className="text-muted-foreground">
                              Related Data
                            </Label>
                            <p className="font-medium text-sm">
                              {alert.relatedData}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timestamps */}
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground pt-2 border-t">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          Triggered:{" "}
                          {new Date(alert.triggeredAt).toLocaleDateString()}
                        </span>
                      </div>
                      {alert.acknowledgedAt && (
                        <div>
                          Acknowledged:{" "}
                          {new Date(alert.acknowledgedAt).toLocaleDateString()}
                        </div>
                      )}
                      {alert.resolvedAt && (
                        <div>
                          Resolved:{" "}
                          {new Date(alert.resolvedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-800"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{alert.title}</DialogTitle>
                          <DialogDescription>
                            Alert details for {alert.patient?.firstName}{" "}
                            {alert.patient?.lastName}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Severity</Label>
                              <Badge variant={getSeverityColor(alert.severity)}>
                                {alert.severity}
                              </Badge>
                            </div>
                            <div>
                              <Label>Type</Label>
                              <p>{alert.type}</p>
                            </div>
                            <div>
                              <Label>Status</Label>
                              <Badge variant={getStatusColor(alert)}>
                                {alert.isResolved
                                  ? "Resolved"
                                  : alert.acknowledged
                                  ? "Acknowledged"
                                  : "Unacknowledged"}
                              </Badge>
                            </div>
                            <div>
                              <Label>Triggered</Label>
                              <p>
                                {new Date(alert.triggeredAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div>
                            <Label>Message</Label>
                            <p className="mt-1 p-2 bg-muted rounded-md">
                              {alert.message}
                            </p>
                          </div>
                          {alert.relatedData && (
                            <div>
                              <Label>Related Data</Label>
                              <p className="mt-1 p-2 bg-muted rounded-md">
                                {alert.relatedData}
                              </p>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    {editingId === alert.id ? (
                      <>
                        <Button
                          onClick={() => saveEdit(alert.id)}
                          size="sm"
                          variant="ghost"
                          className="text-green-600 hover:text-green-800"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={cancelEdit}
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        {!alert.acknowledged && !alert.isResolved && (
                          <Button
                            onClick={() => handleAcknowledge(alert.id)}
                            size="sm"
                            variant="ghost"
                            className="text-orange-600 hover:text-orange-800"
                            title="Acknowledge alert"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        {!alert.isResolved && (
                          <Button
                            onClick={() => onResolve(alert.id)}
                            size="sm"
                            variant="ghost"
                            className="text-green-600 hover:text-green-800"
                            title="Resolve alert"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          onClick={() => startEditing(alert)}
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit alert"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => onDelete(alert.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-800"
                          title="Delete alert"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
