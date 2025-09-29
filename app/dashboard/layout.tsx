"use client";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/general/app-sidebar";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import DashboardHeader from "@/components/general/app-header";

export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // const { user } = useAuth();

  // useEffect(() => {
  //   if (!user) {
  //     router.push("/auth/login");
  //   }
  // }, [user, router]);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen bg-gray-100">
        <AppSidebar />
        <div className="flex flex-col flex-1">
          <DashboardHeader />
          <SidebarTrigger />
          <main className="flex-1 p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
