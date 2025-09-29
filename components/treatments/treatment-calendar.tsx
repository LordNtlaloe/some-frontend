// components/TreatmentCalendar.tsx
import { ChevronLeft, ChevronRight, Stethoscope, User } from "lucide-react";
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

interface TreatmentCalendarProps {
  treatments: any[];
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
}

export function TreatmentCalendar({
  treatments,
  selectedDate,
  setSelectedDate,
}: TreatmentCalendarProps) {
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

  const getTreatmentsForDate = (date: Date) => {
    return treatments.filter((treatment) => {
      const treatmentDate = new Date(treatment.createdAt);
      return treatmentDate.toDateString() === date.toDateString();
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
              const dayTreatments = day ? getTreatmentsForDate(day) : [];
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
                        {dayTreatments.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {dayTreatments.length}
                          </Badge>
                        )}
                      </div>

                      {/* Treatments for the day */}
                      <div className="space-y-1 max-h-20 overflow-y-auto">
                        {dayTreatments.slice(0, 3).map((treatment) => (
                          <div
                            key={treatment.id}
                            className="text-xs p-1 rounded bg-blue-100 text-blue-800"
                          >
                            <div className="flex items-center space-x-1">
                              <Stethoscope className="w-2 h-2" />
                              <span className="truncate flex-1">
                                {treatment.name}
                              </span>
                            </div>
                          </div>
                        ))}
                        {dayTreatments.length > 3 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{dayTreatments.length - 3} more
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
              Treatments for {selectedDate.toLocaleDateString()}
            </CardTitle>
            <CardDescription>
              {getTreatmentsForDate(selectedDate).length} treatments scheduled
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getTreatmentsForDate(selectedDate).map((treatment) => (
                <div
                  key={treatment.id}
                  className="flex items-start justify-between p-3 border rounded-lg"
                >
                  <div className="space-y-1 flex-1">
                    <h4 className="font-medium">{treatment.name}</h4>
                    {treatment.description && (
                      <p className="text-sm text-muted-foreground">
                        {treatment.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <User className="w-3 h-3" />
                        <span>
                          {treatment.visit?.patient.firstName}{" "}
                          {treatment.visit?.patient.lastName}
                        </span>
                      </div>
                      {treatment.duration && (
                        <span>Duration: {treatment.duration}</span>
                      )}
                    </div>
                  </div>
                  {treatment.instructions && (
                    <Badge variant="outline" className="ml-2">
                      Instructions
                    </Badge>
                  )}
                </div>
              ))}
              {getTreatmentsForDate(selectedDate).length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  No treatments for this date
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
