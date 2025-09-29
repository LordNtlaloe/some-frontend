// components/MedicationsManager.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pill, List, User, Plus, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Medication, MedicationFormData } from '@/types/medications';
import MedicationsList from './medications-list';
import MedicationForm from './medications-form';
import PatientMedications from './patients-medications';

export default function MedicationsManager() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('list');

  const fetchMedications = async () => {
    setLoading(true);
    try {
      // In a real app, you might want to fetch recent medications
      // For now, we'll rely on the patient-specific views
      setMedications([]);
    } catch (error) {
      console.error('Error fetching medications:', error);
      toast.error('Failed to load medications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedications();
  }, []);

  const handleCreateMedication = async (formData: MedicationFormData) => {
    const promise = fetch('/api/medications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchMedications();
        setShowForm(false);
        return 'Medication recorded successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to record medication');
      }
    });

    toast.promise(promise, {
      loading: 'Recording medication...',
      success: (message) => message,
      error: (error) => error.message || 'Failed to record medication',
    });
  };

  const handleUpdateMedication = async (id: string, formData: MedicationFormData) => {
    const promise = fetch(`/api/medications/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchMedications();
        setSelectedMedication(null);
        setShowForm(false);
        return 'Medication updated successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update medication');
      }
    });

    toast.promise(promise, {
      loading: 'Updating medication...',
      success: (message) => message,
      error: (error) => error.message || 'Failed to update medication',
    });
  };

  const handleDeleteMedication = async (id: string) => {
    if (!confirm('Are you sure you want to delete this medication?')) return;

    const promise = fetch(`/api/medications/${id}`, {
      method: 'DELETE',
    }).then(async (response) => {
      if (response.ok) {
        await fetchMedications();
        return 'Medication deleted successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete medication');
      }
    });

    toast.promise(promise, {
      loading: 'Deleting medication...',
      success: (message) => message,
      error: (error) => error.message || 'Failed to delete medication',
    });
  };

  const getStats = () => {
    const activeMedications = medications.filter(m => m.isActive);
    const expiredMedications = medications.filter(m => 
      m.endDate && new Date(m.endDate) < new Date()
    );

    return {
      total: medications.length,
      active: activeMedications.length,
      expired: expiredMedications.length,
      completed: medications.filter(m => !m.isActive && m.endDate && new Date(m.endDate) >= new Date()).length,
    };
  };

  const stats = getStats();

  if (loading && medications.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading medications...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">Medications</h1>
            <p className="text-muted-foreground mt-2">
              Manage and track patient medications and prescriptions
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Medication
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Medications</CardTitle>
              <Pill className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Medications</CardTitle>
              <Badge variant="default">ACTIVE</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expired</CardTitle>
              <Badge variant="destructive">EXPIRED</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expired}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <Badge variant="outline">COMPLETED</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completed}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Medications Management</CardTitle>
            <CardDescription>
              View, record, and manage patient medications and prescriptions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList>
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  All Medications
                </TabsTrigger>
                <TabsTrigger value="patients" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Patient Medications
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <MedicationsList
                  onEdit={(medication) => {
                    setSelectedMedication(medication);
                    setShowForm(true);
                  }}
                  onDelete={handleDeleteMedication}
                />
              </TabsContent>

              <TabsContent value="patients" className="space-y-4">
                <PatientMedications
                  onEdit={(medication) => {
                    setSelectedMedication(medication);
                    setShowForm(true);
                  }}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Medication Form Dialog */}
        <MedicationForm
          open={showForm}
          onOpenChange={setShowForm}
          medication={selectedMedication}
          onSubmit={selectedMedication ? 
            (data) => handleUpdateMedication(selectedMedication.id, data) : 
            handleCreateMedication
          }
          onCancel={() => {
            setSelectedMedication(null);
            setShowForm(false);
          }}
        />
      </div>
    </div>
  );
}