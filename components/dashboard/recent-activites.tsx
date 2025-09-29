// components/dashboard/RecentActivities.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, AlertTriangle, Stethoscope } from 'lucide-react';
import { useEffect, useState } from 'react';

interface RecentActivitiesProps {
  loading?: boolean;
}

interface RecentActivity {
  visits: Array<{
    id: string;
    date: string;
    type: string;
    patient: {
      firstName: string;
      lastName: string;
    };
    assignedStaff?: {
      firstName: string;
      lastName: string;
    };
  }>;
  alerts: Array<{
    id: string;
    type: string;
    severity: string;
    triggeredAt: string;
    patient: {
      firstName: string;
      lastName: string;
    };
  }>;
}

export function RecentActivities({ loading = false }: RecentActivitiesProps) {
  const [activities, setActivities] = useState<RecentActivity | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchRecentActivities() {
      try {
        const response = await fetch('/api/dashboard/recent-activities');
        if (!response.ok) throw new Error('Failed to fetch recent activities');
        const data = await response.json();
        setActivities(data.recentActivities || data);
      } catch (error) {
        console.error('Error fetching recent activities:', error);
        setActivities({ visits: [], alerts: [] });
      } finally {
        setIsLoading(false);
      }
    }

    fetchRecentActivities();
  }, []);

  if (isLoading || loading) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>Loading activities...</CardDescription>
        </CardHeader>
        <CardContent>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center space-x-4 py-3 border-b">
              <div className="animate-pulse h-8 w-8 bg-gray-200 rounded-full"></div>
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!activities) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>No activities data available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Failed to load activities
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'destructive';
      case 'HIGH': return 'destructive';
      case 'MEDIUM': return 'secondary';
      case 'LOW': return 'outline';
      default: return 'outline';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const allActivities = [
    ...activities.visits.map(visit => ({
      ...visit,
      activityType: 'visit' as const,
      icon: Stethoscope,
      timestamp: visit.date
    })),
    ...activities.alerts.map(alert => ({
      ...alert,
      activityType: 'alert' as const,
      icon: AlertTriangle,
      timestamp: alert.triggeredAt
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
   .slice(0, 8);

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Recent Activities
        </CardTitle>
        <CardDescription>
          Latest visits and health alerts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {allActivities.map((activity) => {
          const Icon = activity.icon;
          
          return (
            <div key={activity.id} className="flex items-start space-x-4">
              <div className="p-2 bg-muted rounded-lg">
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {activity.patient.firstName} {activity.patient.lastName}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(activity.timestamp)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted-foreground">
                    {activity.activityType === 'visit' 
                      ? `${activity.type} visit` 
                      : `${activity.type} alert`
                    }
                  </p>
                  {activity.activityType === 'alert' && (
                    <Badge variant={getSeverityColor(activity.severity)} className="text-xs">
                      {activity.severity}
                    </Badge>
                  )}
                </div>
                {activity.activityType === 'visit' && activity.assignedStaff && (
                  <p className="text-xs text-muted-foreground">
                    Staff: {activity.assignedStaff.firstName} {activity.assignedStaff.lastName}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {allActivities.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No recent activities
          </div>
        )}
      </CardContent>
    </Card>
  );
}