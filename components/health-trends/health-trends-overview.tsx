// components/PatientTrendsOverview.tsx
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Search,
  User,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUp,
  ArrowDown,
  ArrowRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface PatientTrendsOverviewProps {
  trends: any[];
  loading: boolean;
  onPatientSelect: (patientId: string) => void;
}

interface PatientSummary {
  patientId: string;
  patientName: string;
  trends: any[];
  improving: number;
  declining: number;
  stable: number;
  lastUpdated: string;
}

export function PatientTrendsOverview({
  trends,
  loading,
  onPatientSelect,
}: PatientTrendsOverviewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<PatientSummary | null>(
    null
  );
  const [patientSummaries, setPatientSummaries] = useState<PatientSummary[]>(
    []
  );

  useEffect(() => {
    const summaries = calculatePatientSummaries();
    setPatientSummaries(summaries);
  }, [trends]);

  const calculatePatientSummaries = (): PatientSummary[] => {
    const patientMap = new Map();

    trends.forEach((trend) => {
      const patientId = trend.patientId;
      const patientName = `${trend.patient?.firstName || "Unknown"} ${
        trend.patient?.lastName || "Patient"
      }`;

      if (!patientMap.has(patientId)) {
        patientMap.set(patientId, {
          patientId,
          patientName,
          trends: [],
          improving: 0,
          declining: 0,
          stable: 0,
          lastUpdated: trend.calculatedAt,
        });
      }

      const patientSummary = patientMap.get(patientId);
      patientSummary.trends.push(trend);

      if (trend.trend === "IMPROVING") patientSummary.improving++;
      else if (trend.trend === "DECLINING") patientSummary.declining++;
      else patientSummary.stable++;

      if (new Date(trend.calculatedAt) > new Date(patientSummary.lastUpdated)) {
        patientSummary.lastUpdated = trend.calculatedAt;
      }
    });

    return Array.from(patientMap.values());
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "IMPROVING":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "DECLINING":
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case "STABLE":
        return <Minus className="w-4 h-4 text-blue-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "IMPROVING":
        return "text-green-600 bg-green-50 border-green-200";
      case "DECLINING":
        return "text-red-600 bg-red-50 border-red-200";
      case "STABLE":
        return "text-blue-600 bg-blue-50 border-blue-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const filteredPatients = patientSummaries.filter((patient) =>
    patient.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePatientSelect = (patient: PatientSummary) => {
    setSelectedPatient(patient);
    onPatientSelect(patient.patientId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading health trends...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Search patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Patient List */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Patients</CardTitle>
              <CardDescription>
                {filteredPatients.length} patients with trend data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
              {filteredPatients.map((patient) => (
                <Card
                  key={patient.patientId}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedPatient?.patientId === patient.patientId
                      ? "ring-2 ring-primary"
                      : ""
                  }`}
                  onClick={() => handlePatientSelect(patient)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <User className="w-8 h-8 text-muted-foreground" />
                        <div>
                          <h4 className="font-semibold text-sm">
                            {patient.patientName}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {patient.trends.length} metrics
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {patient.improving > 0 && (
                          <Badge
                            variant="outline"
                            className="text-green-600 border-green-200 text-xs"
                          >
                            {patient.improving}
                          </Badge>
                        )}
                        {patient.declining > 0 && (
                          <Badge
                            variant="outline"
                            className="text-red-600 border-red-200 text-xs"
                          >
                            {patient.declining}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredPatients.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No patients found
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Patient Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPatient ? (
            <>
              {/* Patient Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{selectedPatient.patientName}</CardTitle>
                      <CardDescription>
                        Health trends overview - Last updated:{" "}
                        {new Date(
                          selectedPatient.lastUpdated
                        ).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant="outline"
                        className="text-green-600 border-green-200"
                      >
                        {selectedPatient.improving} improving
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-red-600 border-red-200"
                      >
                        {selectedPatient.declining} declining
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-blue-600 border-blue-200"
                      >
                        {selectedPatient.stable} stable
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Trends Grid */}
              <div className="grid gap-4 md:grid-cols-2">
                {selectedPatient.trends.map((trend) => (
                  <Card key={trend.id} className={getTrendColor(trend.trend)}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold capitalize">
                          {trend.metric.toLowerCase().replace(/_/g, " ")}
                        </h4>
                        {getTrendIcon(trend.trend)}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Current:</span>
                          <span className="font-semibold">
                            {trend.currentValue}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Previous:</span>
                          <span>{trend.previousValue}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Change:</span>
                          <div className="flex items-center">
                            {trend.changePercentage > 0 ? (
                              <ArrowUp className="w-3 h-3 text-green-600 mr-1" />
                            ) : trend.changePercentage < 0 ? (
                              <ArrowDown className="w-3 h-3 text-red-600 mr-1" />
                            ) : (
                              <ArrowRight className="w-3 h-3 text-blue-600 mr-1" />
                            )}
                            <span
                              className={
                                trend.changePercentage > 0
                                  ? "text-green-600"
                                  : trend.changePercentage < 0
                                  ? "text-red-600"
                                  : "text-blue-600"
                              }
                            >
                              {Math.abs(trend.changePercentage)}%
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Confidence:</span>
                          <Badge
                            variant="outline"
                            className={
                              trend.confidence >= 80
                                ? "text-green-600 border-green-200"
                                : trend.confidence >= 60
                                ? "text-yellow-600 border-yellow-200"
                                : "text-red-600 border-red-200"
                            }
                          >
                            {trend.confidence}%
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {trend.summary}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <User className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Select a Patient</h3>
                <p className="text-muted-foreground text-center">
                  Choose a patient from the list to view their health trends
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
