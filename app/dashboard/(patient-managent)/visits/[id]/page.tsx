// app/visits/page.tsx
import { Metadata } from "next";
import VisitManager from "@/components/visits/visits-manager";

export const metadata: Metadata = {
  title: "Patient Visits - Medical System",
  description: "Manage patient visits, medical records, and SOAP documentation",
};

export default function VisitsPage() {
  return <VisitManager />;
}
