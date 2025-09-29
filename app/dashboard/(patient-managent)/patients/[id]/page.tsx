"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Stethoscope,
  AlertTriangle,
  FileText,
  Droplets,
  Shield,
} from "lucide-react";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  contactInfo: string;
  address?: string;
  emergencyContact?: string;
  bloodType?: string;
  allergies?: string;
  chronicConditions?: string;
  medicalHistory?: string;
  user: {
    email: string;
    name: string;
    role: string;
    isVerified: boolean;
  };
  visits: Array<{
    id: string;
    date: string;
    visitType: string;
    vitalSigns: Array<any>;
    treatments: Array<any>;
    labResults: Array<any>;
    diagnoses: Array<any>;
  }>;
  vitalSigns: Array<any>;
  healthAlerts: Array<any>;
}

export default function PatientDetailPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    if (params.id) {
      fetchPatient();
    }
  }, [params.id]);

  const fetchPatient = async () => {
    try {
      const response = await fetch(`/api/patients/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setPatient(data);
      } else {
        router.push("/patients");
      }
    } catch (error) {
      console.error("Error fetching patient:", error);
      router.push("/patients");
    } finally {
      setLoading(false);
    }
  };

  const getGenderColor = (gender: string) => {
    switch (gender.toLowerCase()) {
      case "male":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "female":
        return "bg-pink-100 text-pink-800 border-pink-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getBloodTypeColor = (bloodType?: string) => {
    if (!bloodType) return "bg-gray-100 text-gray-800 border-gray-200";

    switch (bloodType) {
      case "A+":
      case "A-":
        return "bg-red-100 text-red-800 border-red-200";
      case "B+":
      case "B-":
        return "bg-green-100 text-green-800 border-green-200";
      case "O+":
      case "O-":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "AB+":
      case "AB-":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
              <div className="space-y-6">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/patients">
              <Button variant="outline" size="icon" className="rounded-full">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                {patient.firstName} {patient.lastName}
              </h1>
              <p className="text-gray-600">Patient Healthcare Profile</p>
            </div>
          </div>
          <Link href={`/patients/${patient.id}/edit`}>
            <Button size="lg">
              <Edit className="h-5 w-5 mr-2" />
              Edit Profile
            </Button>
          </Link>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-8 bg-white rounded-lg p-1 shadow-sm border">
          {["overview", "visits", "medical", "alerts"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === "overview" && <OverviewTab patient={patient} />}
            {activeTab === "visits" && <VisitsTab patient={patient} />}
            {activeTab === "medical" && <MedicalTab patient={patient} />}
            {activeTab === "alerts" && <AlertsTab patient={patient} />}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Visits</span>
                  <Badge variant="outline" className="text-lg">
                    {patient.visits.length}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Active Alerts</span>
                  <Badge
                    variant="outline"
                    className="text-lg bg-red-50 text-red-700"
                  >
                    {patient.healthAlerts.length}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Vital Records</span>
                  <Badge variant="outline" className="text-lg">
                    {patient.vitalSigns.length}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Personal Information */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Personal Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow icon={<User className="h-4 w-4" />} label="Age">
                  {patient.age} years
                </InfoRow>
                <InfoRow
                  icon={<Calendar className="h-4 w-4" />}
                  label="Date of Birth"
                >
                  {new Date(patient.dateOfBirth).toLocaleDateString()}
                </InfoRow>
                <InfoRow icon={<Shield className="h-4 w-4" />} label="Gender">
                  <Badge className={getGenderColor(patient.gender)}>
                    {patient.gender}
                  </Badge>
                </InfoRow>
                {patient.bloodType && (
                  <InfoRow
                    icon={<Droplets className="h-4 w-4" />}
                    label="Blood Type"
                  >
                    <Badge className={getBloodTypeColor(patient.bloodType)}>
                      {patient.bloodType}
                    </Badge>
                  </InfoRow>
                )}
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow icon={<Mail className="h-4 w-4" />} label="Email">
                  {patient.user.email}
                </InfoRow>
                <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone">
                  {patient.contactInfo}
                </InfoRow>
                {patient.address && (
                  <InfoRow
                    icon={<MapPin className="h-4 w-4" />}
                    label="Address"
                  >
                    <span className="text-sm">{patient.address}</span>
                  </InfoRow>
                )}
                {patient.emergencyContact && (
                  <InfoRow
                    icon={<AlertTriangle className="h-4 w-4" />}
                    label="Emergency Contact"
                  >
                    <span className="text-sm">{patient.emergencyContact}</span>
                  </InfoRow>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Tab Components
function OverviewTab({ patient }: { patient: Patient }) {
  return (
    <>
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest patient visits and records</CardDescription>
        </CardHeader>
        <CardContent>
          {patient.visits.length > 0 ? (
            <div className="space-y-4">
              {patient.visits.slice(0, 3).map((visit) => (
                <div
                  key={visit.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <div className="font-medium capitalize">
                      {visit.visitType.toLowerCase()} Visit
                    </div>
                    <div className="text-sm text-gray-600">
                      {new Date(visit.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {visit.diagnoses.length > 0 && (
                      <Badge variant="outline">
                        {visit.diagnoses.length} Diagnoses
                      </Badge>
                    )}
                    {visit.treatments.length > 0 && (
                      <Badge variant="outline">
                        {visit.treatments.length} Treatments
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Stethoscope className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No recent visits recorded</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Health Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={<Stethoscope className="h-6 w-6" />}
              value={patient.visits.length}
              label="Total Visits"
              color="blue"
            />
            <StatCard
              icon={<FileText className="h-6 w-6" />}
              value={patient.vitalSigns.length}
              label="Vital Records"
              color="green"
            />
            <StatCard
              icon={<AlertTriangle className="h-6 w-6" />}
              value={patient.healthAlerts.length}
              label="Active Alerts"
              color="red"
            />
            <StatCard
              icon={<User className="h-6 w-6" />}
              value={patient.age}
              label="Age"
              color="purple"
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
}

function VisitsTab({ patient }: { patient: Patient }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Visit History</CardTitle>
        <CardDescription>All patient visits and consultations</CardDescription>
      </CardHeader>
      <CardContent>
        {patient.visits.length > 0 ? (
          <div className="space-y-4">
            {patient.visits.map((visit) => (
              <div
                key={visit.id}
                className="p-4 border rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold capitalize">
                      {visit.visitType.toLowerCase()} Visit
                    </h4>
                    <p className="text-sm text-gray-600">
                      {new Date(visit.date).toLocaleDateString()} at{" "}
                      {new Date(visit.date).toLocaleTimeString()}
                    </p>
                  </div>
                  <Badge variant="outline">{visit.visitType}</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-blue-600">
                      {visit.vitalSigns.length}
                    </div>
                    <div className="text-gray-600">Vitals</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-green-600">
                      {visit.treatments.length}
                    </div>
                    <div className="text-gray-600">Treatments</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-purple-600">
                      {visit.labResults.length}
                    </div>
                    <div className="text-gray-600">Lab Results</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-orange-600">
                      {visit.diagnoses.length}
                    </div>
                    <div className="text-gray-600">Diagnoses</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Stethoscope className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No visits recorded
            </h3>
            <p className="text-gray-600">
              This patient hasn't had any visits yet.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MedicalTab({ patient }: { patient: Patient }) {
  return (
    <div className="space-y-6">
      {patient.allergies && (
        <Card className="bg-white/80 backdrop-blur-sm border-red-200">
          <CardHeader>
            <CardTitle className="text-red-700">Allergies</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{patient.allergies}</p>
          </CardContent>
        </Card>
      )}

      {patient.chronicConditions && (
        <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
          <CardHeader>
            <CardTitle className="text-orange-700">
              Chronic Conditions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">
              {patient.chronicConditions}
            </p>
          </CardContent>
        </Card>
      )}

      {patient.medicalHistory && (
        <Card className="bg-white/80 backdrop-blur-sm border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-700">Medical History</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">
              {patient.medicalHistory}
            </p>
          </CardContent>
        </Card>
      )}

      {!patient.allergies &&
        !patient.chronicConditions &&
        !patient.medicalHistory && (
          <Card className="bg-white/80 backdrop-blur-sm text-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No medical information
            </h3>
            <p className="text-gray-600">
              Medical records haven't been added yet.
            </p>
          </Card>
        )}
    </div>
  );
}

function AlertsTab({ patient }: { patient: Patient }) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Health Alerts</CardTitle>
        <CardDescription>
          Active health alerts and notifications
        </CardDescription>
      </CardHeader>
      <CardContent>
        {patient.healthAlerts.length > 0 ? (
          <div className="space-y-4">
            {patient.healthAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 border border-red-200 rounded-lg bg-red-50"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-red-800">
                      {alert.title}
                    </h4>
                    <p className="text-red-700 text-sm mt-1">{alert.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-red-600">
                      <span>
                        Triggered:{" "}
                        {new Date(alert.triggeredAt).toLocaleDateString()}
                      </span>
                      <Badge
                        variant="outline"
                        className="bg-red-100 text-red-700"
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertTriangle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No active alerts
            </h3>
            <p className="text-gray-600">No health alerts for this patient.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Reusable Components
function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-gray-600">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <div className="text-sm font-medium text-gray-900">{children}</div>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: string;
}) {
  const colorClasses = {
    blue: "text-blue-600 bg-blue-100",
    green: "text-green-600 bg-green-100",
    red: "text-red-600 bg-red-100",
    purple: "text-purple-600 bg-purple-100",
  }[color];

  return (
    <div className="text-center p-4 border rounded-lg bg-white">
      <div
        className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${colorClasses} mb-2`}
      >
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}
