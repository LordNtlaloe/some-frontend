// app/appointments/page.tsx
import { Suspense } from "react";
import { Metadata } from "next";
import AppointmentManager from "@/components/appointments/appointment-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Appointments - Medical System",
  description: "Manage and schedule patient appointments",
};

// Loading component for better UX
export default function AppointmentManagerSkeleton() {
  return (
    <div className="min-h-screen bg-background p-6">
      <AppointmentManager />
    </div>
  );
}
