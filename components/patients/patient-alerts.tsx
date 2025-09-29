// components/patients/patient-alerts.tsx
import { HealthAlert } from "@/types/patients";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface PatientAlertsProps {
  alerts: HealthAlert[];
}

export default function PatientAlerts({ alerts }: PatientAlertsProps) {
  if (!alerts || alerts.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          <div className="flex flex-col items-center space-y-2">
            <svg
              className="w-12 h-12 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="font-medium">No Active Alerts</h3>
            <p className="text-sm">All health alerts are currently resolved</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case "HIGH":
        return "destructive";
      case "MEDIUM":
        return "default";
      case "LOW":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "HIGH":
        return (
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        );
      case "MEDIUM":
        return (
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        );
      case "LOW":
        return (
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    try {
      // In a real application, you would call an API to resolve the alert
      console.log("Resolving alert:", alertId);
      // await fetch(`/api/alerts/${alertId}/resolve`, { method: 'POST' });
      // You might want to refresh the patient data after resolving
    } catch (error) {
      console.error("Error resolving alert:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Health Alerts</h3>
        <Badge variant="outline" className="px-3 py-1">
          {alerts.length} Active Alert{alerts.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {alerts.map((alert) => (
        <Card
          key={alert.id}
          className={
            alert.isResolved
              ? "opacity-60 border-l-4 border-l-gray-300"
              : `border-l-4 ${
                  alert.severity === "HIGH"
                    ? "border-l-red-500"
                    : alert.severity === "MEDIUM"
                    ? "border-l-orange-500"
                    : "border-l-yellow-500"
                }`
          }
        >
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2">
                {getSeverityIcon(alert.severity)}
                <CardTitle className="text-lg">{alert.type}</CardTitle>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant={getSeverityVariant(alert.severity)}>
                  {alert.severity}
                </Badge>
                {alert.isResolved ? (
                  <Badge
                    variant="outline"
                    className="bg-green-50 text-green-700"
                  >
                    Resolved
                  </Badge>
                ) : (
                  <Badge variant="destructive">Active</Badge>
                )}
              </div>
            </div>
            <CardDescription>
              Triggered: {new Date(alert.triggeredAt).toLocaleDateString()} at{" "}
              {new Date(alert.triggeredAt).toLocaleTimeString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm mb-4">{alert.message}</p>
            <div className="flex justify-between items-center">
              <div className="text-xs text-muted-foreground">
                Last updated: {new Date(alert.triggeredAt).toLocaleDateString()}
              </div>
              {!alert.isResolved && (
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleResolveAlert(alert.id)}
                  >
                    Mark Resolved
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Alert Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Alert Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-red-600">
                {
                  alerts.filter((a) => a.severity === "HIGH" && !a.isResolved)
                    .length
                }
              </div>
              <div className="text-sm text-muted-foreground">High Priority</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {
                  alerts.filter((a) => a.severity === "MEDIUM" && !a.isResolved)
                    .length
                }
              </div>
              <div className="text-sm text-muted-foreground">
                Medium Priority
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {
                  alerts.filter((a) => a.severity === "LOW" && !a.isResolved)
                    .length
                }
              </div>
              <div className="text-sm text-muted-foreground">Low Priority</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
