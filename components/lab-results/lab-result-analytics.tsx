// components/lab-results-analytics.tsx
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
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  User,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { LabResult, Patient, LabStats } from "@/types/lab-results";

export default function LabResultsAnalytics() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [labStats, setLabStats] = useState<LabStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState("all"); // all, 30d, 90d, 1y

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

  // Fetch lab results for selected patient
  const fetchPatientLabResults = async (patientId: string) => {
    if (!patientId) {
      setLabResults([]);
      setLabStats(null);
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: "1000", // Get more results for analytics
      });

      if (timeRange !== "all") {
        const endDate = new Date();
        const startDate = new Date();

        switch (timeRange) {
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

        // Note: You might need to adjust your API to support date filtering
      }

      const [resultsResponse, statsResponse] = await Promise.all([
        fetch(`/api/lab-results/patient/${patientId}?${params.toString()}`),
        fetch(`/api/lab-results/stats/${patientId}`),
      ]);

      if (resultsResponse.ok) {
        const resultsData = await resultsResponse.json();
        setLabResults(resultsData.labResults || resultsData || []);
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setLabStats(statsData);
      }
    } catch (error) {
      console.error("Error fetching patient lab results:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientLabResults(selectedPatientId);
    }
  }, [selectedPatientId, timeRange]);

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const getCategoryStats = () => {
    if (!labStats) return [];

    return labStats.categories.map((category) => ({
      name: category.testCategory.replace("_", " "),
      count: category._count.id,
      lastTest: new Date(category._max.date).toLocaleDateString(),
    }));
  };

  const getAbnormalResultsByCategory = () => {
    const abnormalByCategory: { [key: string]: number } = {};

    labResults.forEach((result) => {
      if (result.isAbnormal) {
        abnormalByCategory[result.testCategory] =
          (abnormalByCategory[result.testCategory] || 0) + 1;
      }
    });

    return Object.entries(abnormalByCategory).map(([category, count]) => ({
      category: category.replace("_", " "),
      count,
    }));
  };

  const getRecentTrends = () => {
    // Group by month and count tests
    const monthlyData: { [key: string]: number } = {};

    labResults.forEach((result) => {
      const date = new Date(result.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6) // Last 6 months
      .map(([month, count]) => ({
        month: new Date(month + "-01").toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        count,
      }));
  };

  const renderChartPlaceholder = (
    title: string,
    data: any[],
    description?: string
  ) => {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center border rounded-lg bg-muted/20">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">
                Analytics visualization for {title}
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

  const categoryStats = getCategoryStats();
  const abnormalByCategory = getAbnormalResultsByCategory();
  const recentTrends = getRecentTrends();

  const selectedPatient = getSelectedPatient();

  return (
    <div className="space-y-6">
      {/* Patient Selection and Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Laboratory Results Analytics</CardTitle>
          <CardDescription>
            Analyze laboratory test results and trends over time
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
                  <SelectValue placeholder="Select a patient for analytics" />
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
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedPatient && labStats && (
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
                <div className="grid grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">
                      {labStats.totalTests}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Total Tests
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {labStats.abnormalCount}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Abnormal
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {labStats.totalTests > 0
                        ? Math.round(
                            ((labStats.totalTests - labStats.abnormalCount) /
                              labStats.totalTests) *
                              100
                          )
                        : 0}
                      %
                    </div>
                    <div className="text-sm text-muted-foreground">Normal</div>
                  </div>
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
        ) : labResults.length > 0 ? (
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="categories">By Category</TabsTrigger>
              <TabsTrigger value="abnormal">Abnormal Results</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderChartPlaceholder(
                  "Tests by Category",
                  categoryStats,
                  "Distribution of tests across different categories"
                )}
                {renderChartPlaceholder(
                  "Abnormal Results Trend",
                  abnormalByCategory,
                  "Abnormal results by test category"
                )}
                {renderChartPlaceholder(
                  "Testing Frequency",
                  recentTrends,
                  "Number of tests conducted per month"
                )}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>Normal Results</span>
                      </div>
                      <Badge variant="default">
                        {labStats
                          ? labStats.totalTests - labStats.abnormalCount
                          : 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span>Abnormal Results</span>
                      </div>
                      <Badge variant="destructive">
                        {labStats?.abnormalCount || 0}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                        <span>Test Categories</span>
                      </div>
                      <Badge variant="outline">
                        {labStats?.categories.length || 0}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="categories">
              {renderChartPlaceholder(
                "Detailed Category Analysis",
                categoryStats,
                "Comprehensive breakdown of tests by category"
              )}
            </TabsContent>

            <TabsContent value="abnormal">
              {renderChartPlaceholder(
                "Abnormal Results Analysis",
                abnormalByCategory,
                "Detailed view of abnormal results by category"
              )}
            </TabsContent>

            <TabsContent value="trends">
              {renderChartPlaceholder(
                "Long-term Trends",
                recentTrends,
                "Testing patterns and trends over time"
              )}
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-12 border rounded-lg">
            <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Data Available</h3>
            <p className="text-muted-foreground mb-4">
              No laboratory results found for the selected time range
            </p>
          </div>
        )
      ) : (
        <div className="text-center py-12 border rounded-lg">
          <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Select a Patient</h3>
          <p className="text-muted-foreground">
            Choose a patient to view laboratory results analytics and trends
          </p>
        </div>
      )}
    </div>
  );
}
