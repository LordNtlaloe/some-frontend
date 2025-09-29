// components/PrescriptionList.tsx
import { useState } from "react";
import {
  Search,
  Filter,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Pill,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface PrescriptionListProps {
  prescriptions: any[];
  loading: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterDispensed: string;
  setFilterDispensed: (filter: "all" | "dispensed" | "pending") => void;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
  onMarkDispensed: (id: string) => void;
}

export function PrescriptionList({
  prescriptions,
  loading,
  searchTerm,
  setSearchTerm,
  filterDispensed,
  setFilterDispensed,
  onUpdate,
  onDelete,
  onMarkDispensed,
}: PrescriptionListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const startEditing = (prescription: any) => {
    setEditingId(prescription.id);
    setEditForm({
      medication: prescription.medication,
      dosage: prescription.dosage,
      frequency: prescription.frequency,
      duration: prescription.duration,
      instructions: prescription.instructions,
      prescribedBy: prescription.prescribedBy,
    });
  };

  const saveEdit = async (id: string) => {
    await onUpdate(id, editForm);
    setEditingId(null);
    setEditForm({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading prescriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Search by medication or patient name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="text-muted-foreground w-4 h-4" />
          <Select
            value={filterDispensed}
            onValueChange={(value: "all" | "dispensed" | "pending") =>
              setFilterDispensed(value)
            }
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="dispensed">Dispensed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Prescriptions Grid */}
      {prescriptions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Pill className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No prescriptions found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || filterDispensed !== "all"
                ? "Try changing your search or filter criteria"
                : "Get started by creating a new prescription"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {prescriptions.map((prescription) => (
            <Card
              key={prescription.id}
              className={
                prescription.isDispensed
                  ? "border-green-200 bg-green-50/50"
                  : ""
              }
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold">
                        {editingId === prescription.id ? (
                          <Input
                            value={editForm.medication}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                medication: e.target.value,
                              })
                            }
                            className="w-64"
                          />
                        ) : (
                          prescription.medication
                        )}
                      </h3>
                      <Badge
                        variant={
                          prescription.isDispensed ? "default" : "secondary"
                        }
                        className={
                          prescription.isDispensed
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : ""
                        }
                      >
                        {prescription.isDispensed ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Dispensed
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 mr-1" />
                            Pending
                          </>
                        )}
                      </Badge>
                    </div>

                    {/* Prescription Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <Label className="text-muted-foreground">Dosage</Label>
                        {editingId === prescription.id ? (
                          <Input
                            value={editForm.dosage}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                dosage: e.target.value,
                              })
                            }
                            className="mt-1"
                          />
                        ) : (
                          <p className="font-medium">{prescription.dosage}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Frequency
                        </Label>
                        {editingId === prescription.id ? (
                          <Input
                            value={editForm.frequency}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                frequency: e.target.value,
                              })
                            }
                            className="mt-1"
                          />
                        ) : (
                          <p className="font-medium">
                            {prescription.frequency}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Duration
                        </Label>
                        {editingId === prescription.id ? (
                          <Input
                            value={editForm.duration}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                duration: e.target.value,
                              })
                            }
                            className="mt-1"
                          />
                        ) : (
                          <p className="font-medium">{prescription.duration}</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-muted-foreground">
                          Prescribed By
                        </Label>
                        <p className="font-medium">
                          {prescription.prescribedBy || "N/A"}
                        </p>
                      </div>
                    </div>

                    {/* Instructions */}
                    {prescription.instructions && (
                      <div>
                        <Label className="text-muted-foreground">
                          Instructions
                        </Label>
                        {editingId === prescription.id ? (
                          <Textarea
                            value={editForm.instructions}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                instructions: e.target.value,
                              })
                            }
                            className="mt-1"
                            rows={2}
                          />
                        ) : (
                          <p className="text-sm mt-1">
                            {prescription.instructions}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                      <div>
                        Patient: {prescription.visit?.patient.firstName}{" "}
                        {prescription.visit?.patient.lastName}
                        {prescription.visit?.assignedStaff && (
                          <>
                            {" "}
                            • Staff:{" "}
                            {prescription.visit.assignedStaff.firstName}{" "}
                            {prescription.visit.assignedStaff.lastName}
                          </>
                        )}
                      </div>
                      <div>
                        Created:{" "}
                        {new Date(prescription.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    {editingId === prescription.id ? (
                      <>
                        <Button
                          onClick={() => saveEdit(prescription.id)}
                          size="sm"
                          variant="ghost"
                          className="text-green-600 hover:text-green-800"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={cancelEdit}
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        {!prescription.isDispensed && (
                          <Button
                            onClick={() => onMarkDispensed(prescription.id)}
                            size="sm"
                            variant="ghost"
                            className="text-green-600 hover:text-green-800"
                            title="Mark as dispensed"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          onClick={() => startEditing(prescription)}
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit prescription"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => onDelete(prescription.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-800"
                          title="Delete prescription"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
