// components/users/user-profiles.tsx
import { User } from "@/types/users";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UserProfilesProps {
  user: User;
}

export default function UserProfiles({ user }: UserProfilesProps) {
  return (
    <div className="space-y-6">
      {/* Patient Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Patient Profile</CardTitle>
          <CardDescription>
            Medical profile associated with this user account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user.patientProfile ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Patient Profile Exists</p>
                  <p className="text-sm text-muted-foreground">
                    Profile ID: {user.patientProfile.id}
                  </p>
                </div>
                <Badge variant="default">Active</Badge>
              </div>
              <Button variant="outline" size="sm">
                View Patient Details
              </Button>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-3">
                No patient profile found
              </p>
              <Button variant="outline">Create Patient Profile</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Staff Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Staff Profile</CardTitle>
          <CardDescription>
            Staff profile associated with this user account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user.staffProfile ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Staff Profile Exists</p>
                  <p className="text-sm text-muted-foreground">
                    Profile ID: {user.staffProfile.id}
                  </p>
                </div>
                <Badge variant="default">Active</Badge>
              </div>
              <Button variant="outline" size="sm">
                View Staff Details
              </Button>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-3">
                No staff profile found
              </p>
              <Button variant="outline">Create Staff Profile</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
