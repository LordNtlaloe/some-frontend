// components/AppointmentCalendar.tsx
"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Edit,
} from "lucide-react";
import { Appointment, AppointmentStatus, VisitType } from "@/types/appointments";

interface AppointmentCalendarProps {
  appointments: Appointment[];
  onAppointmentSelect: (appointment: Appointment) => void;
  onEditAppointment: (appointment: Appointment) => void;
}

export default function AppointmentCalendar({
  appointments,
  onAppointmentSelect,
  onEditAppointment,
}: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];

    // Add previous month's days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const firstDayOfWeek = firstDay.getDay();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push(new Date(year, month - 1, prevMonthLastDay - i));
    }

    // Add current month's days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    // Add next month's days
    const totalCells = 42; // 6 weeks
    const daysNeeded = totalCells - days.length;
    for (let i = 1; i <= daysNeeded; i++) {
      days.push(new Date(year, month + 1, i));
    }

    return days;
  }, [currentDate]);

  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.scheduledAt);
      return aptDate.toDateString() === date.toDateString();
    });
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === "next" ? 1 : -1));
      return newDate;
    });
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.SCHEDULED:
        return "bg-blue-100 text-blue-800 hover:bg-blue-100";
      case AppointmentStatus.CONFIRMED:
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case AppointmentStatus.CANCELLED:
        return "bg-red-100 text-red-800 hover:bg-red-100";
      case AppointmentStatus.COMPLETED:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
      default:
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
    }
  };

  const getTypeColor = (type: VisitType) => {
    switch (type) {
      case VisitType.EMERGENCY:
        return "border-red-200 bg-red-50";
      case VisitType.SURGERY:
        return "border-orange-200 bg-orange-50";
      case VisitType.CONSULTATION:
        return "border-purple-200 bg-purple-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Calendar View</CardTitle>
            <CardDescription>
              {currentDate.toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigateMonth("prev")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigateMonth("next")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-px bg-border rounded-md overflow-hidden">
          {/* Day headers */}
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="bg-muted p-3 text-center text-sm font-medium"
            >
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {daysInMonth.map((date, index) => {
            const dayAppointments = getAppointmentsForDate(date);
            const isCurrentMonth = date.getMonth() === currentDate.getMonth();
            const isToday = date.toDateString() === new Date().toDateString();

            return (
              <div
                key={index}
                className={`bg-background p-2 min-h-32 ${
                  !isCurrentMonth ? "text-muted-foreground" : ""
                } ${isToday ? "bg-muted/50 border-2 border-primary" : ""}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span
                    className={`text-sm font-medium ${
                      isToday ? "text-primary" : ""
                    }`}
                  >
                    {date.getDate()}
                  </span>
                </div>

                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {dayAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className={`text-xs p-2 rounded border cursor-pointer ${getTypeColor(
                        appointment.type
                      )}`}
                      onClick={() => onAppointmentSelect(appointment)}
                    >
                      <div className="flex justify-between items-start">
                        <Badge
                          variant="secondary"
                          className={`text-xs mb-1 ${getStatusColor(
                            appointment.status
                          )}`}
                        >
                          {appointment.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditAppointment(appointment);
                          }}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="font-medium truncate">
                        {new Date(appointment.scheduledAt).toLocaleTimeString(
                          [],
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </div>
                      <div className="truncate">
                        {appointment.patient.firstName}{" "}
                        {appointment.patient.lastName}
                      </div>
                      <div className="text-muted-foreground truncate">
                        {appointment.type}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
