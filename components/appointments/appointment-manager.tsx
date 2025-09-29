// components/AppointmentManager.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, List, Clock, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Appointment, AppointmentFormData } from '@/types/appointments';
import AppointmentCalendar from './appointment-calendar';
import AppointmentList from './appointment-list';
import AppointmentForm from './appointments-form';
import UpcomingAppointments from './upcoming-appointments';

export default function AppointmentManager() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/appointments');
      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || data || []);
      } else {
        throw new Error('Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCreateAppointment = async (formData: AppointmentFormData) => {
    const promise = fetch('/api/appointments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchAppointments();
        setShowForm(false);
        return 'Appointment created successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create appointment');
      }
    });

    toast.promise(promise, {
      loading: 'Creating appointment...',
      success: (message: any) => message,
      error: (error: { message: any; }) => error.message || 'Failed to create appointment',
    });
  };

  const handleUpdateAppointment = async (id: string, formData: AppointmentFormData) => {
    const promise = fetch(`/api/appointments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    }).then(async (response) => {
      if (response.ok) {
        await fetchAppointments();
        setSelectedAppointment(null);
        setShowForm(false);
        return 'Appointment updated successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update appointment');
      }
    });

    toast.promise(promise, {
      loading: 'Updating appointment...',
      success: (message: any) => message,
      error: (error: { message: any; }) => error.message || 'Failed to update appointment',
    });
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this appointment?')) return;

    const promise = fetch(`/api/appointments/${id}`, {
      method: 'DELETE',
    }).then(async (response) => {
      if (response.ok) {
        await fetchAppointments();
        return 'Appointment deleted successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete appointment');
      }
    });

    toast.promise(promise, {
      loading: 'Deleting appointment...',
      success: (message: any) => message,
      error: (error: { message: any; }) => error.message || 'Failed to delete appointment',
    });
  };

  const handleSendReminder = async (id: string) => {
    const promise = fetch(`/api/appointments/${id}/reminder`, {
      method: 'POST',
    }).then(async (response) => {
      if (response.ok) {
        await fetchAppointments();
        return 'Reminder sent successfully';
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send reminder');
      }
    });

    toast.promise(promise, {
      loading: 'Sending reminder...',
      success: (message: any) => message,
      error: (error: { message: any; }) => error.message || 'Failed to send reminder',
    });
  };

  const getStats = () => {
    const today = new Date().toDateString();
    const todayAppointments = appointments.filter(apt => 
      new Date(apt.scheduledAt).toDateString() === today
    );

    return {
      total: appointments.length,
      today: todayAppointments.length,
      scheduled: appointments.filter(apt => apt.status === 'SCHEDULED').length,
      confirmed: appointments.filter(apt => apt.status === 'CONFIRMED').length,
    };
  };

  const stats = getStats();

  if (loading && appointments.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading appointments...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">Appointment Management</h1>
            <p className="text-muted-foreground mt-2">
              Manage and schedule patient appointments
            </p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Appointment
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today&apos;s Appointments</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.today}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
              <Badge variant="secondary">SCHEDULED</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.scheduled}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
              <Badge variant="default">CONFIRMED</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.confirmed}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Appointments Overview</CardTitle>
            <CardDescription>
              View and manage all appointments in different formats
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="calendar" className="space-y-4">
              <TabsList>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Calendar View
                </TabsTrigger>
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  List View
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Upcoming
                </TabsTrigger>
              </TabsList>

              <TabsContent value="calendar" className="space-y-4">
                <AppointmentCalendar
                  appointments={appointments}
                  onAppointmentSelect={setSelectedAppointment}
                  onEditAppointment={(appointment: any) => {
                    setSelectedAppointment(appointment);
                    setShowForm(true);
                  }}
                />
              </TabsContent>

              <TabsContent value="list" className="space-y-4">
                <AppointmentList
                  appointments={appointments}
                  onEdit={(appointment: any) => {
                    setSelectedAppointment(appointment);
                    setShowForm(true);
                  }}
                  onDelete={handleDeleteAppointment}
                  onSendReminder={handleSendReminder}
                />
              </TabsContent>

              <TabsContent value="upcoming" className="space-y-4">
                <UpcomingAppointments
                  onEdit={(appointment: any) => {
                    setSelectedAppointment(appointment);
                    setShowForm(true);
                  }}
                  onSendReminder={handleSendReminder}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Appointment Form Dialog */}
        <AppointmentForm
          open={showForm}
          onOpenChange={setShowForm}
          appointment={selectedAppointment}
          onSubmit={selectedAppointment ? 
            (data: any) => handleUpdateAppointment(selectedAppointment.id, data) : 
            handleCreateAppointment
          }
          onCancel={() => {
            setSelectedAppointment(null);
            setShowForm(false);
          }}
        />
      </div>
    </div>
  );
}