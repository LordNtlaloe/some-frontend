import {
  Calendar,
  Home,
  Inbox,
  Search,
  Settings,
  Users,
  Stethoscope,
  FileText,
  Activity,
  AlertTriangle,
  TrendingUp,
  Pill,
  ClipboardList,
  UserCheck,
  BarChart3,
  HeartPulse,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";

// Menu items organized by categories
const items = [
  {
    group: "Dashboard",
    items: [
      {
        title: "Overview",
        url: "/dashboard",
        icon: Home,
      },
    ],
  },
  {
    group: "Patient Management",
    items: [
      {
        title: "Patients",
        url: "/dashboard/patients",
        icon: Users,
      },
      {
        title: "Appointments",
        url: "/dashboard/appointments",
        icon: Calendar,
      },
      {
        title: "Visits",
        url: "/dashboard/visits",
        icon: Stethoscope,
      },
    ],
  },
  {
    group: "Medical Records",
    items: [
      {
        title: "Vital Signs",
        url: "/dashboard/vital-signs",
        icon: Activity,
      },
      {
        title: "Lab Results",
        url: "/dashboard/lab-results",
        icon: ClipboardList,
      },
      {
        title: "Diagnoses",
        url: "/dashboard/diagnoses",
        icon: FileText,
      },
      {
        title: "Medications",
        url: "/dashboard/medications",
        icon: Pill,
      },
      {
        title: "Prescriptions",
        url: "/dashboard/prescriptions",
        icon: FileText,
      },
      {
        title: "Treatments",
        url: "/dashboard/treatments",
        icon: HeartPulse,
      },
    ],
  },
  {
    group: "Monitoring & Alerts",
    items: [
      {
        title: "Health Alerts",
        url: "/dashboard/health-alerts",
        icon: AlertTriangle,
      },
      {
        title: "Health Trends",
        url: "/dashboard/health-trends",
        icon: TrendingUp,
      },
      {
        title: "Treatment Patterns",
        url: "/dashboard/treatment-patterns",
        icon: Activity,
      },
    ],
  },
  {
    group: "Administration",
    items: [
      {
        title: "Staff",
        url: "/dashboard/staff",
        icon: UserCheck,
      },
      {
        title: "Users",
        url: "/dashboard/users",
        icon: Users,
      },
      {
        title: "Audit Logs",
        url: "/dashboard/audits",
        icon: Inbox,
      },
      {
        title: "Settings",
        url: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        {items.map((group) => (
          <SidebarGroup key={group.group}>
            <SidebarGroupLabel>{group.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
