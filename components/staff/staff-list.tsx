// components/staff/staff-list.tsx
import { Staff } from "@/types/staff";
import { Button } from "@/components/ui/button";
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

interface StaffListProps {
  staff: Staff[];
  loading: boolean;
  selectedStaff: Staff | null;
  pagination: any;
  onStaffSelect: (staff: Staff) => void;
  onPageChange: (page: number) => void;
}

export default function StaffList({
  staff,
  loading,
  selectedStaff,
  pagination,
  onStaffSelect,
  onPageChange,
}: StaffListProps) {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const getDepartmentColor = (department: string) => {
    const colors: { [key: string]: string } = {
      Cardiology: "bg-red-100 text-red-800",
      Neurology: "bg-blue-100 text-blue-800",
      Pediatrics: "bg-green-100 text-green-800",
      Surgery: "bg-purple-100 text-purple-800",
      Emergency: "bg-orange-100 text-orange-800",
      Radiology: "bg-indigo-100 text-indigo-800",
      Pharmacy: "bg-pink-100 text-pink-800",
      Laboratory: "bg-cyan-100 text-cyan-800",
      Administration: "bg-gray-100 text-gray-800",
    };
    return colors[department] || "bg-gray-100 text-gray-800";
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

  if (!staff || staff.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        No staff members found
      </div>
    );
  }

  return (
    <div className="divide-y">
      {staff.map((staffMember) => (
        <div
          key={staffMember.id}
          onClick={() => onStaffSelect(staffMember)}
          className={`p-4 cursor-pointer transition-colors hover:bg-muted/50 ${
            selectedStaff?.id === staffMember.id ? "bg-muted" : ""
          }`}
        >
          <div className="flex items-start space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {getInitials(staffMember.firstName, staffMember.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-sm truncate">
                    {staffMember.firstName} {staffMember.lastName}
                  </h4>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge
                      variant="outline"
                      className={`text-xs ${getDepartmentColor(
                        staffMember.department
                      )}`}
                    >
                      {staffMember.department}
                    </Badge>
                    <Badge
                      variant={staffMember.isActive ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {staffMember.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {staffMember.contactInfo}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className="text-xs text-muted-foreground">
                    {staffMember._count?.assignedVisits || 0} visits
                  </span>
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
