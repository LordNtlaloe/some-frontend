// components/patients/patients-list.tsx
import { Patient } from "@/types/patients";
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

interface PatientListProps {
  patients: Patient[];
  loading: boolean;
  selectedPatient: Patient | null;
  pagination: any;
  onPatientSelect: (patient: Patient) => void;
  onPageChange: (page: number) => void;
}

export default function PatientList({
  patients,
  loading,
  selectedPatient,
  pagination,
  onPatientSelect,
  onPageChange,
}: PatientListProps) {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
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

  if (!patients || patients.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        No patients found
      </div>
    );
  }

  return (
    <div className="divide-y">
      {patients.map((patient) => (
        <div
          key={patient.id}
          onClick={() => onPatientSelect(patient)}
          className={`p-4 cursor-pointer transition-colors hover:bg-muted/50 ${
            selectedPatient?.id === patient.id ? "bg-muted" : ""
          }`}
        >
          <div className="flex items-start space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {getInitials(patient.firstName, patient.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-sm truncate">
                    {patient.firstName} {patient.lastName}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {patient.gender}, {patient.age} years
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {patient.contactInfo}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  {patient._count?.healthAlerts > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {patient._count.healthAlerts} Alert
                      {patient._count.healthAlerts > 1 ? "s" : ""}
                    </Badge>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {patient._count?.visits || 0} visit
                    {(patient._count?.visits || 0) !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Pagination - Only show if we have pagination data */}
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
