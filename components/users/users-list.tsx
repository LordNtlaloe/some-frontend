// components/users/users-list.tsx
import { User } from "@/types/users";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface UsersListProps {
  users: User[];
  loading: boolean;
  selectedUser: User | null;
  pagination: any;
  onUserSelect: (user: User) => void;
  onPageChange: (page: number) => void;
}

export default function UsersList({
  users,
  loading,
  selectedUser,
  pagination,
  onUserSelect,
  onPageChange,
}: UsersListProps) {
  const getInitials = (name?: string, email?: string) => {
    if (name) {
      return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return email ? email[0].toUpperCase() : "U";
  };

  const getRoleColor = (role: string) => {
    const colors: { [key: string]: string } = {
      ADMIN: "bg-red-100 text-red-800",
      DOCTOR: "bg-blue-100 text-blue-800",
      NURSE: "bg-green-100 text-green-800",
      STAFF: "bg-purple-100 text-purple-800",
      PATIENT: "bg-orange-100 text-orange-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center space-x-3 animate-pulse">
            <div className="w-10 h-10 bg-muted rounded-full"></div>
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        No users found
      </div>
    );
  }

  return (
    <div className="divide-y">
      {users.map((user) => (
        <div
          key={user.id}
          onClick={() => onUserSelect(user)}
          className={`p-4 cursor-pointer transition-colors hover:bg-muted/50 ${
            selectedUser?.id === user.id ? "bg-muted" : ""
          }`}
        >
          <div className="flex items-start space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {getInitials(user.name, user.email)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-sm truncate">
                    {user.name || "No Name"}
                  </h4>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge
                      variant="outline"
                      className={`text-xs ${getRoleColor(user.role)}`}
                    >
                      {user.role}
                    </Badge>
                    <Badge
                      variant={user.isVerified ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {user.isVerified ? "Verified" : "Unverified"}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className="text-xs text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                  {(user.patientProfile || user.staffProfile) && (
                    <div className="flex space-x-1">
                      {user.patientProfile && (
                        <Badge variant="outline" className="text-xs">
                          Patient
                        </Badge>
                      )}
                      {user.staffProfile && (
                        <Badge variant="outline" className="text-xs">
                          Staff
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="p-4 border-t">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => onPageChange(pagination.page - 1)}
                  className={
                    pagination.page <= 1 ? "pointer-events-none opacity-50" : ""
                  }
                />
              </PaginationItem>

              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                const page = i + 1;
                return (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={page === pagination.page}
                      onClick={() => onPageChange(page)}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              <PaginationItem>
                <PaginationNext
                  onClick={() => onPageChange(pagination.page + 1)}
                  className={
                    pagination.page >= pagination.pages
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
