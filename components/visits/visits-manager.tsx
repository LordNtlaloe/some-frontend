// components/VisitManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, List, User, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Visit, VisitFormData, VisitType } from "@/types/visits";
import VisitList from "./visits-list";
import VisitForm from "./visits-form";
import PatientVisits from "./patient-visits";
import VisitDetail from "./visit-details";

export default function VisitManager() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("list");

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/visits");
      if (response.ok) {
        const data = await response.json();
        setVisits(data || []);
      } else {
        throw new Error("Failed to fetch visits");
      }
    } catch (error) {
      console.error("Error fetching visits:", error);
      toast.error("Failed to load visits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const handleCreateVisit = async (formData: VisitFormData) => {
    const promise = fetch("/api/visits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchVisits();
        setShowForm(false);
        return "Visit created successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create visit");
      }
    });

    toast.promise(promise, {
      loading: "Creating visit...",
      success: (message) => message,
      error: (error) => error.message || "Failed to create visit",
    });
  };

  const handleUpdateVisit = async (id: string, formData: VisitFormData) => {
    const promise = fetch(`/api/visits/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchVisits();
        setSelectedVisit(null);
        setShowForm(false);
        return "Visit updated successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update visit");
      }
    });

    toast.promise(promise, {
      loading: "Updating visit...",
      success: (message) => message,
      error: (error) => error.message || "Failed to update visit",
    });
  };

  const handleDeleteVisit = async (id: string) => {
    if (!confirm("Are you sure you want to delete this visit?")) return;

    const promise = fetch(`/api/visits/${id}`, {
      method: "DELETE",
    }).then(async (response) => {
      if (response.ok) {
        await fetchVisits();
        return "Visit deleted successfully";
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete visit");
      }
    });

    toast.promise(promise, {
      loading: "Deleting visit...",
      success: (message) => message,
      error: (error) => error.message || "Failed to delete visit",
    });
  };

  const getStats = () => {
    const today = new Date().toDateString();
    const todayVisits = visits.filter(
      (visit) => new Date(visit.date).toDateString() === today
    );

    return {
      total: visits.length,
      today: todayVisits.length,
      emergency: visits.filter(
        (visit) => visit.visitType === VisitType.EMERGENCY
      ).length,
      followUp: visits.filter((visit) => visit.followUpRequired).length,
    };
  };

  const stats = getStats();

  const getVisitTypeColor = (type: VisitType) => {
    switch (type) {
      case VisitType.EMERGENCY:
        return "bg-red-100 text-red-800";
      case VisitType.SURGERY:
        return "bg-orange-100 text-orange-800";
      case VisitType.CONSULTATION:
        return "bg-blue-100 text-blue-800";
      case VisitType.FOLLOW_UP:
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading && visits.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading visits...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Patient Visits
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage patient visits, medical records, and SOAP notes
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Visit
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Visits
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today&apos;s Visits
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.today}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Emergency</CardTitle>
              <Badge variant="destructive">EMERGENCY</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.emergency}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Follow-up Required
              </CardTitle>
              <Badge variant="secondary">FOLLOW UP</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.followUp}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Medical Visits Overview</CardTitle>
            <CardDescription>
              View and manage patient visits, medical records, and clinical
              documentation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-4"
            >
              <TabsList>
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  All Visits
                </TabsTrigger>
                <TabsTrigger
                  value="patients"
                  className="flex items-center gap-2"
                >
                  <User className="h-4 w-4" />
                  Patient Visits
                </TabsTrigger>
                {selectedVisit && (
                  <TabsTrigger
                    value="detail"
                    className="flex items-center gap-2"
                  >
                    <Calendar className="h-4 w-4" />
                    Visit Details
                  </TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <VisitList
                  visits={visits}
                  onEdit={(visit: any) => {
                    setSelectedVisit(visit);
                    setShowForm(true);
                  }}
                  onDelete={handleDeleteVisit}
                  onViewDetails={(visit: any) => {
                    setSelectedVisit(visit);
                    setActiveTab("detail");
                  }}
                  getVisitTypeColor={getVisitTypeColor}
                />
              </TabsContent>

              <TabsContent value="patients" className="space-y-4">
                <PatientVisits
                  onViewDetails={(visit: any) => {
                    setSelectedVisit(visit);
                    setActiveTab("detail");
                  }}
                />
              </TabsContent>

              <TabsContent value="detail" className="space-y-4">
                {selectedVisit ? (
                  <VisitDetail
                    visit={selectedVisit}
                    onEdit={() => {
                      setShowForm(true);
                    }}
                    onBack={() => setActiveTab("list")}
                    getVisitTypeColor={getVisitTypeColor}
                  />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No visit selected
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Visit Form Dialog */}
        <VisitForm
          open={showForm}
          onOpenChange={setShowForm}
          visit={selectedVisit}
          onSubmit={
            selectedVisit
              ? (data: any) => handleUpdateVisit(selectedVisit.id, data)
              : handleCreateVisit
          }
          onCancel={() => {
            setSelectedVisit(null);
            setShowForm(false);
          }}
        />
      </div>
    </div>
  );
}
