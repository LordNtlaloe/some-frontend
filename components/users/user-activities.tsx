// components/users/user-activity.tsx
import type { User } from "@/types/users";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface UserActivityProps {
  user: User;
}

export default function UserActivity({ user }: UserActivityProps) {
  // Mock activity data - in a real app, this would come from an API
  const activities = [
    {
      id: 1,
      action: "Account Created",
      timestamp: user.createdAt,
      details: "User account was created",
    },
    {
      id: 2,
      action: "Profile Updated",
      timestamp: user.updatedAt,
      details: "User information was updated",
    },
    ...(user.isVerified
      ? [
          {
            id: 3,
            action: "Account Verified",
            timestamp: user.updatedAt,
            details: "User account was verified",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>User account activities and events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 border rounded-lg"
              >
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{activity.action}</p>
                  <p className="text-sm text-muted-foreground">
                    {activity.details}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
