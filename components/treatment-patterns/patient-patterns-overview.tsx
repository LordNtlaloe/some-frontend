// components/PatientPatternsOverview.tsx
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
import { Search, User, Brain, Target, Calendar } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface PatientPatternsOverviewProps {
  patterns: any[];
  loading: boolean;
  onPatientSelect: (patientId: string) => void;
}

interface PatientSummary {
  patientId: string;
  patientName: string;
  patterns: any[];
  activePatterns: number;
  highConfidencePatterns: number;
  lastDetected: string;
  avgConfidence: number;
}

export function PatientPatternsOverview({
  patterns,
  loading,
  onPatientSelect,
}: PatientPatternsOverviewProps) {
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
  }, [patterns]);

  const calculatePatientSummaries = (): PatientSummary[] => {
    const patientMap = new Map();

    patterns.forEach((pattern) => {
      const patientId = pattern.patientId;
      const patientName = `${pattern.patient?.firstName || "Unknown"} ${
        pattern.patient?.lastName || "Patient"
      }`;

      if (!patientMap.has(patientId)) {
        patientMap.set(patientId, {
          patientId,
          patientName,
          patterns: [],
          activePatterns: 0,
          highConfidencePatterns: 0,
          lastDetected: pattern.detectedAt,
          avgConfidence: 0,
        });
      }

      const patientSummary = patientMap.get(patientId);
      patientSummary.patterns.push(pattern);

      if (pattern.isActive) patientSummary.activePatterns++;
      if (pattern.confidence >= 80) patientSummary.highConfidencePatterns++;

      if (
        new Date(pattern.detectedAt) > new Date(patientSummary.lastDetected)
      ) {
        patientSummary.lastDetected = pattern.detectedAt;
      }
    });

    // Calculate average confidence for each patient
    Array.from(patientMap.values()).forEach((patient) => {
      patient.avgConfidence =
        patient.patterns.reduce(
          (sum: number, p: any) => sum + p.confidence,
          0
        ) / patient.patterns.length;
    });

    return Array.from(patientMap.values());
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-green-600";
    if (confidence >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getConfidenceVariant = (confidence: number) => {
    if (confidence >= 80) return "default";
    if (confidence >= 60) return "secondary";
    return "destructive";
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
          <p className="text-muted-foreground">Loading treatment patterns...</p>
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
                {filteredPatients.length} patients with detected patterns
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
                            {patient.patterns.length} patterns
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={getConfidenceVariant(patient.avgConfidence)}
                          className="text-xs mb-1"
                        >
                          {patient.avgConfidence.toFixed(0)}%
                        </Badge>
                        <div className="flex items-center space-x-1">
                          {patient.activePatterns > 0 && (
                            <Badge
                              variant="outline"
                              className="text-green-600 border-green-200 text-xs"
                            >
                              {patient.activePatterns}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <Progress
                      value={patient.avgConfidence}
                      className="mt-2 h-1"
                    />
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
                        Treatment patterns overview - Last detected:{" "}
                        {new Date(
                          selectedPatient.lastDetected
                        ).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        {selectedPatient.patterns.length} total patterns
                      </Badge>
                      <Badge
                        variant="default"
                        className="bg-green-50 text-green-700 border-green-200"
                      >
                        {selectedPatient.activePatterns} active
                      </Badge>
                      <Badge variant="secondary">
                        {selectedPatient.highConfidencePatterns} high confidence
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Patterns Grid */}
              <div className="grid gap-4">
                {selectedPatient.patterns.map((pattern) => (
                  <Card
                    key={pattern.id}
                    className={
                      pattern.isActive
                        ? "border-l-4 border-l-blue-500"
                        : "border-l-4 border-l-gray-300"
                    }
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center space-x-3">
                            <Brain className="w-5 h-5 text-blue-600" />
                            <div>
                              <h4 className="font-semibold capitalize">
                                {pattern.patternType.replace(/_/g, " ")}
                              </h4>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge
                                  variant={getConfidenceVariant(
                                    pattern.confidence
                                  )}
                                >
                                  {pattern.confidence}% confidence
                                </Badge>
                                <Badge
                                  variant={
                                    pattern.isActive ? "default" : "secondary"
                                  }
                                >
                                  {pattern.isActive ? "Active" : "Inactive"}
                                </Badge>
                                {pattern.frequency && (
                                  <Badge variant="outline">
                                    {pattern.frequency}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>

                          <p className="text-sm text-muted-foreground">
                            {pattern.description}
                          </p>

                          <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>
                                Detected:{" "}
                                {new Date(
                                  pattern.detectedAt
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Target className="w-4 h-4" />
                              <span>AI-detected pattern</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Brain className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Select a Patient</h3>
                <p className="text-muted-foreground text-center">
                  Choose a patient from the list to view their treatment
                  patterns
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
