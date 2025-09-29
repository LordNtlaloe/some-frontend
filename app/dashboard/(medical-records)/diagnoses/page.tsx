// app/diagnoses/page.tsx
import { Metadata } from "next";
import DiagnosesManager from "@/components/diagnosis/diagnosis-manager";

export const metadata: Metadata = {
  title: "Diagnoses - Medical System",
  description: "Manage and track patient medical diagnoses",
};

export default function DiagnosesPage() {
  return <DiagnosesManager />;
}
