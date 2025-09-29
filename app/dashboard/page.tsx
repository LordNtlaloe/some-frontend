// app/dashboard/page.tsx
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
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

// Import components
import { StatsCards } from "@/components/dashboard/stat-cards";
import { VisitTrendsChart } from "@/components/dashboard/visit-trends-chart";
import { DepartmentDistributionChart } from "@/components/dashboard/department-distribution";
import { MedicationUsageChart } from "@/components/dashboard/medication-usage";
import { RecentActivities } from "@/components/dashboard/recent-activites";

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState("30days");
  const [loading, setLoading] = useState(false);
  const [additionalMetrics, setAdditionalMetrics] = useState({
    avgWaitTime: 0,
    patientSatisfaction: 0,
    readmissionRate: 0,
  });

  useEffect(() => {
    fetchAdditionalMetrics();
  }, []);

  const fetchAdditionalMetrics = async () => {
    try {
      const response = await fetch("/api/analytics/additional-metrics");
      if (response.ok) {
        const data = await response.json();
        setAdditionalMetrics(data.metrics);
      }
    } catch (error) {
      console.error("Error fetching additional metrics:", error);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    // Trigger re-fetch in all components by changing a key or using state
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Healthcare Dashboard
            </h1>
            <p className="text-muted-foreground mt-2">
              Overview of hospital operations and patient care metrics
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="time-range">Time Range:</Label>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="90days">Last 90 days</SelectItem>
                  <SelectItem value="1year">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <StatsCards loading={loading} />

        {/* Charts Grid */}
        <div className="grid gap-6 grid-cols-4">
          <VisitTrendsChart timeRange={timeRange} loading={loading} />
          <DepartmentDistributionChart loading={loading} />
          <MedicationUsageChart loading={loading} />
          <RecentActivities loading={loading} />
        </div>

        {/* Additional Metrics */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg. Wait Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {additionalMetrics.avgWaitTime} min
              </div>
              <p className="text-xs text-muted-foreground">
                Real-time average wait time
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Patient Satisfaction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {additionalMetrics.patientSatisfaction}%
              </div>
              <p className="text-xs text-muted-foreground">
                Current satisfaction rate
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Readmission Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {additionalMetrics.readmissionRate}%
              </div>
              <p className="text-xs text-muted-foreground">
                30-day readmission rate
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
