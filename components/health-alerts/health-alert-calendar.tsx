// components/HealthAlertsCalendar.tsx
import {
  ChevronLeft,
  ChevronRight,
  Bell,
  AlertTriangle,
  User,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HealthAlertsCalendarProps {
  alerts: any[];
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}

export function HealthAlertsCalendar({
  alerts,
  selectedDate,
  setSelectedDate,
}: HealthAlertsCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const navigateMonth = (direction: "prev" | "next") => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(
      currentMonth.getMonth() + (direction === "next" ? 1 : -1)
    );
    setCurrentMonth(newMonth);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    const days = [];
    const startingDay = firstDay.getDay();

    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const getAlertsForDate = (date: Date) => {
    return alerts.filter((alert) => {
      const alertDate = new Date(alert.triggeredAt);
      return alertDate.toDateString() === date.toDateString();
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return "bg-red-100 text-red-800";
      case "HIGH":
        return "bg-orange-100 text-orange-800";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800";
      case "LOW":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const days = getDaysInMonth(currentMonth);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">
          {currentMonth.toLocaleString("default", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth("prev")}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(new Date())}
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth("next")}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardContent className="p-0">
          {/* Week Days Header */}
          <div className="grid grid-cols-7 border-b">
            {weekDays.map((day) => (
              <div
                key={day}
                className="p-4 text-center text-sm font-medium text-muted-foreground border-r last:border-r-0"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {days.map((day, index) => {
              const dayAlerts = day ? getAlertsForDate(day) : [];
              const isToday =
                day && day.toDateString() === new Date().toDateString();
              const isSelected =
                day && day.toDateString() === selectedDate.toDateString();
              const criticalAlerts = dayAlerts.filter(
                (a) => a.severity === "CRITICAL" && !a.isResolved
              ).length;

              return (
                <div
                  key={index}
                  className={`min-h-[120px] border-r border-b p-2 ${
                    !day ? "bg-muted/20" : "hover:bg-muted/30 cursor-pointer"
                  } ${isToday ? "bg-blue-50 border-blue-200" : ""} ${
                    isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""
                  } ${criticalAlerts > 0 ? "bg-red-50 border-red-200" : ""}`}
                  onClick={() => day && setSelectedDate(day)}
                >
                  {day && (
                    <>
                      <div className="flex justify-between items-start mb-1">
                        <span
                          className={`text-sm font-medium ${
                            isToday ? "text-blue-600" : "text-foreground"
                          }`}
                        >
                          {day.getDate()}
                        </span>
                        {dayAlerts.length > 0 && (
                          <Badge
                            variant={
                              criticalAlerts > 0 ? "destructive" : "secondary"
                            }
                            className="text-xs"
                          >
                            {dayAlerts.length}
                          </Badge>
                        )}
                      </div>

                      {/* Alerts for the day */}
                      <div className="space-y-1 max-h-20 overflow-y-auto">
                        {dayAlerts.slice(0, 3).map((alert) => (
                          <div
                            key={alert.id}
                            className={`text-xs p-1 rounded ${getSeverityColor(
                              alert.severity
                            )}`}
                          >
                            <div className="flex items-center space-x-1">
                              <Bell className="w-2 h-2" />
                              <span className="truncate flex-1">
                                {alert.title}
                              </span>
                              {alert.isResolved && (
                                <CheckCircle className="w-2 h-2 flex-shrink-0" />
                              )}
                            </div>
                          </div>
                        ))}
                        {dayAlerts.length > 3 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{dayAlerts.length - 3} more
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Date Details */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>
              Alerts for {selectedDate.toLocaleDateString()}
            </CardTitle>
            <CardDescription>
              {getAlertsForDate(selectedDate).length} alerts triggered
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getAlertsForDate(selectedDate).map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between p-3 border rounded-lg"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{alert.title}</h4>
                      <Badge
                        variant={
                          getSeverityColor(alert.severity).includes("red")
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {alert.message}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <User className="w-3 h-3" />
                        <span>
                          {alert.patient?.firstName} {alert.patient?.lastName}
                        </span>
                      </div>
                      <span>Type: {alert.type}</span>
                      <span>
                        {alert.isResolved
                          ? "Resolved"
                          : alert.acknowledged
                          ? "Acknowledged"
                          : "Unacknowledged"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {getAlertsForDate(selectedDate).length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  No alerts for this date
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
