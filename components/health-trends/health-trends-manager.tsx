// components/HealthTrendsManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  Search,
  Filter,
  User,
  Activity,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HealthTrendsList } from "./health-trends-lists";
import { TrendAnalysis } from "./health-trends-analysis";
import { HealthTrendForm } from "./health-trends-form";
import { PatientTrendsOverview } from "./health-trends-overview";

interface Patient {
  firstName: string;
  lastName: string;
  age?: number;
  gender?: string;
}

export interface HealthTrend {
  id: string;
  patientId: string;
  metric: string;
  trend: "IMPROVING" | "DECLINING" | "STABLE";
  period: string;
  currentValue: number;
  previousValue: number;
  changePercentage: number;
  summary: string;
  confidence: number;
  calculatedAt: string;
  patient?: Patient;
}

export interface HealthTrendFormData {
  patientId: string;
  metric: string;
  trend: "IMPROVING" | "DECLINING" | "STABLE";
  period: string;
  currentValue: number;
  previousValue: number;
  changePercentage: number;
  summary: string;
  confidence: number;
}

export default function HealthTrendsManager() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "trends" | "analysis" | "create"
  >("overview");
  const [trends, setTrends] = useState<HealthTrend[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTrends();
  }, []);

  const fetchTrends = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/health-trends");
      const data = await response.json();
      setTrends(data.healthTrends || data);
    } catch (error) {
      console.error("Error fetching health trends:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientTrends = async (patientId: string) => {
    try {
      const response = await fetch(`/api/health-trends/patient/${patientId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching patient trends:", error);
    }
  };

  const fetchPatientTrendSummary = async (patientId: string) => {
    try {
      const response = await fetch(
        `/api/health-trends/patient/${patientId}/summary`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching patient trend summary:", error);
    }
  };

  const createHealthTrend = async (formData: HealthTrendFormData) => {
    try {
      const response = await fetch("/api/health-trends", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newTrend = await response.json();
        setTrends((prev) => [...prev, newTrend]);
        return newTrend;
      }
    } catch (error) {
      console.error("Error creating health trend:", error);
    }
  };

  const deleteHealthTrend = async (id: string) => {
    try {
      const response = await fetch(`/api/health-trends/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setTrends((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (error) {
      console.error("Error deleting health trend:", error);
    }
  };

  const getTrendStats = () => {
    const total = trends.length;
    const improving = trends.filter((t) => t.trend === "IMPROVING").length;
    const declining = trends.filter((t) => t.trend === "DECLINING").length;
    const stable = trends.filter((t) => t.trend === "STABLE").length;
    const highConfidence = trends.filter((t) => t.confidence >= 80).length;

    return { total, improving, declining, stable, highConfidence };
  };

  const stats = getTrendStats();

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Health Trends Analysis
            </h1>
            <p className="text-muted-foreground mt-2">
              Monitor and analyze patient health trends and patterns
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {stats.total} trends
            </Badge>
            <Badge
              variant="default"
              className="text-sm bg-green-50 text-green-700 border-green-200"
            >
              {stats.improving} improving
            </Badge>
            <Badge variant="destructive" className="text-sm">
              {stats.declining} declining
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Health Trends</CardTitle>
                <CardDescription>
                  Analyze patient health metrics and identify trends
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs
              value={activeTab}
              onValueChange={(value: any) => setActiveTab(value)}
              className="w-full"
            >
              <div className="px-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger
                    value="overview"
                    className="flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="trends"
                    className="flex items-center gap-2"
                  >
                    <TrendingUp className="w-4 h-4" />
                    All Trends
                  </TabsTrigger>
                  <TabsTrigger
                    value="analysis"
                    className="flex items-center gap-2"
                  >
                    <TrendingDown className="w-4 h-4" />
                    Analysis
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    New Trend
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview" className="p-6 space-y-4">
                <PatientTrendsOverview
                  trends={trends}
                  loading={loading}
                  onPatientSelect={setSelectedPatientId}
                />
              </TabsContent>

              <TabsContent value="trends" className="p-6 space-y-4">
                <HealthTrendsList
                  trends={trends}
                  loading={loading}
                  onDelete={deleteHealthTrend}
                />
              </TabsContent>

              <TabsContent value="analysis" className="p-6 space-y-4">
                <TrendAnalysis trends={trends} />
              </TabsContent>

              <TabsContent value="create" className="p-6 space-y-4">
                <HealthTrendForm onSubmit={createHealthTrend} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
