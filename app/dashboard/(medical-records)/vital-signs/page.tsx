// app/vital-signs/page.tsx
import { Metadata } from "next";
import VitalSignsManager from "@/components/vital-signs/vitals-manager";

export const metadata: Metadata = {
  title: "Vital Signs - Medical System",
  description: "Monitor and track patient vital signs",
};

export default function VitalSignsPage() {
  return <VitalSignsManager />;
}
