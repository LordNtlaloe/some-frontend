// components/UpcomingAppointments.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Send, Loader2 } from 'lucide-react';
import { Appointment } from '@/types/appointments';

interface UpcomingAppointmentsProps {
  onEdit: (appointment: Appointment) => void;
  onSendReminder: (id: string) => void;
}

export default function UpcomingAppointments({ onEdit, onSendReminder }: UpcomingAppointmentsProps) {
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUpcomingAppointments = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/appointments/upcoming?days=7');
      if (response.ok) {
        const data = await response.json();
        setUpcomingAppointments(data || []);
      }
    } catch (error) {
      console.error('Error fetching upcoming appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUpcomingAppointments();
  }, []);

  const getTimeUntilAppointment = (scheduledAt: string) => {
    const now = new Date();
    const appointmentTime = new Date(scheduledAt);
    const diffMs = appointmentTime.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diffDays > 0) {
      return `${diffDays}d ${diffHours}h`;
    } else if (diffHours > 0) {
      return `${diffHours}h`;
    } else {
      return 'Soon';
    }
  };

  const getUrgencyColor = (scheduledAt: string) => {
    const now = new Date();
    const appointmentTime = new Date(scheduledAt);
    const diffHours = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (diffHours < 24) return 'text-red-600 bg-red-100';
    if (diffHours < 48) return 'text-orange-600 bg-orange-100';
    return 'text-green-600 bg-green-100';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex justify-center items-center p-8">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading upcoming appointments...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Appointments</CardTitle>
        <CardDescription>
          Appointments scheduled for the next 7 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Time Until</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Reminder</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcomingAppointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell className="font-medium">
                    {appointment.patient.firstName} {appointment.patient.lastName}
                    <div className="text-sm text-muted-foreground">
                      {appointment.patient.contactInfo}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {new Date(appointment.scheduledAt).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(appointment.scheduledAt).toLocaleTimeString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getUrgencyColor(appointment.scheduledAt)}>
                      {getTimeUntilAppointment(appointment.scheduledAt)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{appointment.type.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell>
                    {appointment.assignedStaff ? (
                      `${appointment.assignedStaff.firstName} ${appointment.assignedStaff.lastName}`
                    ) : (
                      <span className="text-muted-foreground">Not assigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={appointment.reminderSent ? "default" : "outline"}>
                      {appointment.reminderSent ? 'Sent' : 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(appointment)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onSendReminder(appointment.id)}
                          disabled={appointment.reminderSent}
                        >
                          <Send className="mr-2 h-4 w-4" />
                          Send Reminder
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {upcomingAppointments.length === 0 && !loading && (
          <div className="text-center py-8 text-muted-foreground">
            No upcoming appointments in the next 7 days.
          </div>
        )}
      </CardContent>
    </Card>
  );
}