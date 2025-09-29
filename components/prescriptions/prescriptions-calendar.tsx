// components/PrescriptionCalendar.tsx
import { ChevronLeft, ChevronRight, Pill, CheckCircle } from "lucide-react";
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

interface PrescriptionCalendarProps {
  prescriptions: any[];
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}

export function PrescriptionCalendar({
  prescriptions,
  selectedDate,
  setSelectedDate,
}: PrescriptionCalendarProps) {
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

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const getPrescriptionsForDate = (date: Date) => {
    return prescriptions.filter((prescription) => {
      const prescriptionDate = new Date(prescription.createdAt);
      return prescriptionDate.toDateString() === date.toDateString();
    });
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
              const dayPrescriptions = day ? getPrescriptionsForDate(day) : [];
              const isToday =
                day && day.toDateString() === new Date().toDateString();
              const isSelected =
                day && day.toDateString() === selectedDate.toDateString();

              return (
                <div
                  key={index}
                  className={`min-h-[120px] border-r border-b p-2 ${
                    !day ? "bg-muted/20" : "hover:bg-muted/30 cursor-pointer"
                  } ${isToday ? "bg-blue-50 border-blue-200" : ""} ${
                    isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""
                  }`}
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
                        {dayPrescriptions.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {dayPrescriptions.length}
                          </Badge>
                        )}
                      </div>

                      {/* Prescriptions for the day */}
                      <div className="space-y-1 max-h-20 overflow-y-auto">
                        {dayPrescriptions.slice(0, 3).map((prescription) => (
                          <div
                            key={prescription.id}
                            className={`text-xs p-1 rounded ${
                              prescription.isDispensed
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            <div className="flex items-center space-x-1">
                              <Pill className="w-2 h-2" />
                              <span className="truncate flex-1">
                                {prescription.medication}
                              </span>
                              {prescription.isDispensed && (
                                <CheckCircle className="w-2 h-2 flex-shrink-0" />
                              )}
                            </div>
                          </div>
                        ))}
                        {dayPrescriptions.length > 3 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{dayPrescriptions.length - 3} more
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
              Prescriptions for {selectedDate.toLocaleDateString()}
            </CardTitle>
            <CardDescription>
              {getPrescriptionsForDate(selectedDate).length} prescriptions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getPrescriptionsForDate(selectedDate).map((prescription) => (
                <div
                  key={prescription.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="space-y-1">
                    <h4 className="font-medium">{prescription.medication}</h4>
                    <p className="text-sm text-muted-foreground">
                      {prescription.dosage} • {prescription.frequency} •{" "}
                      {prescription.duration}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Patient: {prescription.visit?.patient.firstName}{" "}
                      {prescription.visit?.patient.lastName}
                    </p>
                  </div>
                  <Badge
                    variant={prescription.isDispensed ? "default" : "secondary"}
                    className={
                      prescription.isDispensed
                        ? "bg-green-100 text-green-800 hover:bg-green-100"
                        : ""
                    }
                  >
                    {prescription.isDispensed ? "Dispensed" : "Pending"}
                  </Badge>
                </div>
              ))}
              {getPrescriptionsForDate(selectedDate).length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  No prescriptions for this date
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
