// components/patients/PatientDetail.tsx
import { useState } from "react";
import { Patient } from "@/types/patients";
import PatientOverview from "./patients-overwiew";
import PatientVisits from "./patient-visits";
import PatientVitals from "./patient-vitals";
import PatientAlerts from "./patient-alerts";
import PatientMedicalHistory from "./patient-medical-history";

interface PatientDetailProps {
  patient: Patient;
  onUpdate: () => void;
}

const tabs = [
  { id: "overview", name: "Overview" },
  { id: "visits", name: "Visits" },
  { id: "vitals", name: "Vital Signs" },
  { id: "alerts", name: "Health Alerts" },
  { id: "history", name: "Medical History" },
];

export default function PatientDetail({
  patient,
  onUpdate,
}: PatientDetailProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <PatientOverview patient={patient} />;
      case "visits":
        return <PatientVisits visits={patient.visits} />;
      case "vitals":
        return <PatientVitals vitals={patient.vitalSigns} />;
      case "alerts":
        return <PatientAlerts alerts={patient.healthAlerts} />;
      case "history":
        return <PatientMedicalHistory patient={patient} onUpdate={onUpdate} />;
      default:
        return <PatientOverview patient={patient} />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Patient Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {patient.firstName} {patient.lastName}
            </h2>
            <p className="text-gray-600">
              {patient.gender} • {patient.age} years • DOB:{" "}
              {new Date(patient.dateOfBirth).toLocaleDateString()}
            </p>
            <p className="text-gray-500 text-sm">{patient.contactInfo}</p>
          </div>
          <div className="text-right">
            {patient.bloodType && (
              <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-medium">
                Blood Type: {patient.bloodType}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">{renderTabContent()}</div>
    </div>
  );
}
