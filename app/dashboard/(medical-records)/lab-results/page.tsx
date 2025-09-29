// app/lab-results/page.tsx
import { Metadata } from "next";
import LabResultsManager from "@/components/lab-results/lab-results-manager";

export const metadata: Metadata = {
  title: "Lab Results - Medical System",
  description: "Manage and track patient laboratory test results",
};

export default function LabResultsPage() {
  return <LabResultsManager />;
}
