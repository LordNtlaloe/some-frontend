// components/patient-visits.tsx
"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Calendar, User } from "lucide-react";
import { Visit, VisitType, Patient } from "@/types/visits";

interface PatientVisitsProps {
  onViewDetails: (visit: Visit) => void;
}

export default function PatientVisits({ onViewDetails }: PatientVisitsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [patientVisits, setPatientVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(false);

  // Fetch patients from API
  const fetchPatients = async () => {
    setLoadingPatients(true);
    try {
      const response = await fetch("/api/patients?limit=100");
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || data || []);
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoadingPatients(false);
    }
  };

  // Fetch visits for selected patient
  const fetchPatientVisits = async (patientId: string) => {
    if (!patientId) {
      setPatientVisits([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/visits/patient/${patientId}`);
      if (response.ok) {
        const data = await response.json();
        setPatientVisits(data || []);
      }
    } catch (error) {
      console.error("Error fetching patient visits:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      fetchPatientVisits(selectedPatientId);
    } else {
      setPatientVisits([]);
    }
  }, [selectedPatientId]);

  const getVisitTypeColor = (type: VisitType) => {
    switch (type) {
      case VisitType.EMERGENCY:
        return "bg-red-100 text-red-800";
      case VisitType.SURGERY:
        return "bg-orange-100 text-orange-800";
      case VisitType.CONSULTATION:
        return "bg-blue-100 text-blue-800";
      case VisitType.FOLLOW_UP:
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSelectedPatient = () => {
    return patients.find((patient) => patient.id === selectedPatientId);
  };

  const selectedPatient = getSelectedPatient();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Visit History</CardTitle>
        <CardDescription>
          View visit history for specific patients
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Patient Selection */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="patient">Select Patient</Label>
              <Select
                value={selectedPatientId}
                onValueChange={setSelectedPatientId}
                disabled={loadingPatients}
              >
                <SelectTrigger>
                  {loadingPatients ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading patients...
                    </div>
                  ) : (
                    <SelectValue placeholder="Select a patient to view their visits" />
                  )}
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
                  {patients.length === 0 && !loadingPatients && (
                    <SelectItem value="all" disabled>
                      No patients found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedPatient && (
              <div className="space-y-2">
                <Label>Patient Information</Label>
                <div className="p-3 border rounded-md bg-muted/50">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span className="font-medium">
                      {selectedPatient.firstName} {selectedPatient.lastName}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {selectedPatient.age && `${selectedPatient.age} years`}
                    {selectedPatient.gender && ` • ${selectedPatient.gender}`}
                    {selectedPatient.contactInfo &&
                      ` • ${selectedPatient.contactInfo}`}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Patient Visits Table */}
        {selectedPatient && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Visit History ({patientVisits.length} visits)
              </h3>
              {patientVisits.length > 0 && (
                <Badge variant="outline">
                  Last visit:{" "}
                  {new Date(patientVisits[0].date).toLocaleDateString()}
                </Badge>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : patientVisits.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Chief Complaint</TableHead>
                      <TableHead>Staff</TableHead>
                      <TableHead>Follow-up</TableHead>
                      <TableHead className="w-[80px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patientVisits.map((visit) => (
                      <TableRow key={visit.id}>
                        <TableCell>
                          <div className="font-medium">
                            {new Date(visit.date).toLocaleDateString()}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(visit.date).toLocaleTimeString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getVisitTypeColor(visit.visitType)}>
                            {visit.visitType.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {visit.chiefComplaint || "N/A"}
                        </TableCell>
                        <TableCell>
                          {visit.assignedStaff ? (
                            <div>
                              <div className="font-medium">
                                {visit.assignedStaff.firstName}{" "}
                                {visit.assignedStaff.lastName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {visit.assignedStaff.department}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">
                              Not assigned
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              visit.followUpRequired ? "default" : "outline"
                            }
                          >
                            {visit.followUpRequired
                              ? `Due: ${
                                  visit.followUpDate
                                    ? new Date(
                                        visit.followUpDate
                                      ).toLocaleDateString()
                                    : "N/A"
                                }`
                              : "Not required"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => onViewDetails(visit)}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 border rounded-lg">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Visits Found</h3>
                <p className="text-muted-foreground">
                  No visits found for {selectedPatient.firstName}{" "}
                  {selectedPatient.lastName}
                </p>
              </div>
            )}
          </div>
        )}

        {!selectedPatient && (
          <div className="text-center py-12 border rounded-lg">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Select a Patient</h3>
            <p className="text-muted-foreground mb-4">
              Choose a patient from the dropdown to view their visit history
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Add the missing Label and Loader2 imports
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
