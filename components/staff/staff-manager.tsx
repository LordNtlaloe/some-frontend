// components/staff/staff-dashboard.tsx
"use client";

import { useState, useEffect } from "react";
import { Staff } from "@/types/staff";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import child components
import StaffList from "./staff-list";
import StaffOverview from "./staff-overview";
import StaffSchedule from "./staff-schedule";
import StaffVisits from "./staff-visits";
import CreateStaffForm from "./staff-form";

export default function StaffDashboard() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchStaff();
  }, [currentPage, searchTerm, departmentFilter, statusFilter]);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(departmentFilter && { department: departmentFilter }),
        ...(statusFilter && { isActive: statusFilter }),
      });

      const response = await fetch(`/api/staff?${params}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setStaff(data.staff);
      setPagination(data.pagination);
    } catch (error) {
      console.error("Error fetching staff:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStaffSelect = async (staffMember: Staff) => {
    try {
      const response = await fetch(`/api/staff/${staffMember.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const staffData = await response.json();
      setSelectedStaff(staffData);
    } catch (error) {
      console.error("Error fetching staff details:", error);
    }
  };

  const handleCreateStaff = async (staffData: any) => {
    try {
      const response = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staffData),
      });

      if (response.ok) {
        setIsCreateDialogOpen(false);
        fetchStaff();
      }
    } catch (error) {
      console.error("Error creating staff:", error);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const departments = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Surgery",
    "Emergency",
    "Radiology",
    "Pharmacy",
    "Laboratory",
    "Administration",
  ];

  return (
    <div className="min-h-screen bg-muted/40 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Staff Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage healthcare staff and their schedules
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            Add Staff Member
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Staff
                  </p>
                  <p className="text-2xl font-bold">{pagination.total}</p>
                </div>
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Active Staff
                  </p>
                  <p className="text-2xl font-bold">
                    {staff.filter((s) => s.isActive).length}
                  </p>
                </div>
                <div className="p-2 bg-green-100 rounded-lg">
                  <Activity className="w-4 h-4 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Departments
                  </p>
                  <p className="text-2xl font-bold">
                    {new Set(staff.map((s) => s.department)).size}
                  </p>
                </div>
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Building className="w-4 h-4 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Avg. Visits
                  </p>
                  <p className="text-2xl font-bold">
                    {staff.length > 0
                      ? Math.round(
                          staff.reduce(
                            (acc, s) => acc + s._count.assignedVisits,
                            0
                          ) / staff.length
                        )
                      : 0}
                  </p>
                </div>
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Calendar className="w-4 h-4 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Staff List Sidebar */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Staff Members</CardTitle>
              <CardDescription>Search and filter staff members</CardDescription>

              {/* Search and Filters */}
              <div className="space-y-3">
                <div className="relative">
                  <Input
                    placeholder="Search staff..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <Search className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Select
                    value={departmentFilter}
                    onValueChange={setDepartmentFilter}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <StaffList
                staff={staff}
                loading={loading}
                selectedStaff={selectedStaff}
                pagination={pagination}
                onStaffSelect={handleStaffSelect}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </CardContent>
          </Card>

          {/* Staff Details */}
          <div className="lg:col-span-2">
            {selectedStaff ? (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {getInitials(
                          selectedStaff.firstName,
                          selectedStaff.lastName
                        )}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <CardTitle>
                          {selectedStaff.firstName} {selectedStaff.lastName}
                        </CardTitle>
                        <Badge
                          variant={
                            selectedStaff.isActive ? "default" : "secondary"
                          }
                        >
                          {selectedStaff.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {selectedStaff.licenseNumber && (
                          <Badge variant="outline">
                            License: {selectedStaff.licenseNumber}
                          </Badge>
                        )}
                      </div>
                      <CardDescription>
                        {selectedStaff.department}
                        {selectedStaff.specialization &&
                          ` • ${selectedStaff.specialization}`}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
                      <TabsTrigger
                        value="overview"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Overview
                      </TabsTrigger>
                      <TabsTrigger
                        value="schedule"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Schedule
                      </TabsTrigger>
                      <TabsTrigger
                        value="visits"
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      >
                        Assigned Visits
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="p-6">
                      <StaffOverview staff={selectedStaff} />
                    </TabsContent>

                    <TabsContent value="schedule" className="p-6">
                      <StaffSchedule staff={selectedStaff} />
                    </TabsContent>

                    <TabsContent value="visits" className="p-6">
                      <StaffVisits visits={selectedStaff.assignedVisits} />
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="text-muted-foreground mb-4">
                    <Users className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">
                    No Staff Member Selected
                  </h3>
                  <p className="text-muted-foreground">
                    Select a staff member from the list to view details
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Create Staff Dialog */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
              <DialogDescription>
                Create a new staff profile and assign to a user account.
              </DialogDescription>
            </DialogHeader>
            <CreateStaffForm
              onSubmit={handleCreateStaff}
              onCancel={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Icons (you can replace with your actual icon library)
const Users = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
    />
  </svg>
);

const Activity = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);

const Building = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
    />
  </svg>
);

const Calendar = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

const Search = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);
