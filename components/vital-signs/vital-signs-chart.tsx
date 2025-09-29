// components/vital-signs-charts.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, User, Calendar } from "lucide-react";
import { VitalSigns, Patient } from "@/types/vital-signs";

export default function VitalSignsCharts() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [vitalSigns, setVitalSigns] = useState<VitalSigns[]>([]);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState("7d"); // 7d, 30d, 90d, 1y

  // Fetch patients from API
  const fetchPatients = async () => {
    try {
      const response = await fetch("/api/patients?limit=100");
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || data || []);
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  // Fetch vital signs for selected patient
  const fetchPatientVitalSigns = async (patientId: string) => {
    if (!patientId) {
      setVitalSigns([]);
      return;
    }

    setLoading(true);
    try {
      // Calculate date range based on selected time range
      const endDate = new Date();
      const startDate = new Date();

      switch (timeRange) {
        case "7d":
          startDate.setDate(endDate.getDate() - 7);
          break;
        case "30d":
          startDate.setDate(endDate.getDate() - 30);
          break;
        case "90d":
          startDate.setDate(endDate.getDate() - 90);
          break;
        case "1y":
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
      }

      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        limit: "100",
      });

      const response = await fetch(
        `/api/vital-signs/patient/${patientId}?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setVitalSigns(data.vitalSigns || data || []);
      }
    } catch (error) {
      console.error("Error fetching patient vital signs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientVitalSigns(selectedPatientId);
    }
  }, [selectedPatientId, timeRange]);

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const selectedPatient = getSelectedPatient();

  // Mock chart data - in a real app, you would use a charting library like Chart.js or Recharts
  const renderChartPlaceholder = (title: string, data: any[]) => {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center border rounded-lg bg-muted/20">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">
                Chart visualization for {title}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {data.length} data points available
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const bloodPressureData = vitalSigns.filter(
    (vs) => vs.bloodPressureSystolic && vs.bloodPressureDiastolic
  );
  const heartRateData = vitalSigns.filter((vs) => vs.heartRate);
  const temperatureData = vitalSigns.filter((vs) => vs.temperature);
  const oxygenData = vitalSigns.filter((vs) => vs.oxygenSaturation);
  const bmiData = vitalSigns.filter((vs) => vs.bmi);

  return (
    <div className="space-y-6">
      {/* Patient Selection and Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Vital Signs Trends & Analytics</CardTitle>
          <CardDescription>
            Visualize and analyze patient vital signs over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Patient</label>
              <Select
                value={selectedPatientId}
                onValueChange={setSelectedPatientId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a patient for analysis" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.firstName} {patient.lastName}
                      {patient.age &&
                        ` (${patient.age}${
                          patient.gender ? `, ${patient.gender}` : ""
                        })`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Time Range</label>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedPatient && (
            <div className="p-4 border rounded-lg bg-muted/50">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span className="font-medium">
                      {selectedPatient.firstName} {selectedPatient.lastName}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {selectedPatient.age && `${selectedPatient.age} years`}
                    {selectedPatient.gender && ` • ${selectedPatient.gender}`}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">
                    Data Points
                  </div>
                  <div className="font-medium">{vitalSigns.length} records</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedPatient ? (
        loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-r-transparent" />
          </div>
        ) : vitalSigns.length > 0 ? (
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="bloodPressure">Blood Pressure</TabsTrigger>
              <TabsTrigger value="heartRate">Heart Rate</TabsTrigger>
              <TabsTrigger value="temperature">Temperature</TabsTrigger>
              <TabsTrigger value="oxygen">Oxygen</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderChartPlaceholder(
                  "Blood Pressure Trend",
                  bloodPressureData
                )}
                {renderChartPlaceholder("Heart Rate Trend", heartRateData)}
                {renderChartPlaceholder("Temperature Trend", temperatureData)}
                {renderChartPlaceholder("Oxygen Saturation Trend", oxygenData)}
              </div>
            </TabsContent>

            <TabsContent value="bloodPressure">
              {renderChartPlaceholder(
                "Blood Pressure Detailed Analysis",
                bloodPressureData
              )}
            </TabsContent>

            <TabsContent value="heartRate">
              {renderChartPlaceholder(
                "Heart Rate Detailed Analysis",
                heartRateData
              )}
            </TabsContent>

            <TabsContent value="temperature">
              {renderChartPlaceholder(
                "Temperature Detailed Analysis",
                temperatureData
              )}
            </TabsContent>

            <TabsContent value="oxygen">
              {renderChartPlaceholder(
                "Oxygen Saturation Detailed Analysis",
                oxygenData
              )}
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-12 border rounded-lg">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Data Available</h3>
            <p className="text-muted-foreground mb-4">
              No vital signs records found for the selected time range
            </p>
          </div>
        )
      ) : (
        <div className="text-center py-12 border rounded-lg">
          <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Select a Patient</h3>
          <p className="text-muted-foreground">
            Choose a patient to view vital signs trends and analytics
          </p>
        </div>
      )}
    </div>
  );
}
