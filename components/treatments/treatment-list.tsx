// components/TreatmentList.tsx
import { useState } from "react";
import { Search, Edit, Trash2, Stethoscope, User } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TreatmentListProps {
  treatments: any[];
  loading: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
}

export function TreatmentList({
  treatments,
  loading,
  searchTerm,
  setSearchTerm,
  onUpdate,
  onDelete,
}: TreatmentListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const startEditing = (treatment: any) => {
    setEditingId(treatment.id);
    setEditForm({
      name: treatment.name,
      description: treatment.description,
      duration: treatment.duration,
      instructions: treatment.instructions,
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
          <p className="text-muted-foreground">Loading treatments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Search by treatment name or patient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Treatments Grid */}
      {treatments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Stethoscope className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No treatments found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm
                ? "Try changing your search criteria"
                : "Get started by creating a new treatment"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {treatments.map((treatment) => (
            <Card key={treatment.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold">
                        {editingId === treatment.id ? (
                          <Input
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({ ...editForm, name: e.target.value })
                            }
                            className="w-64"
                          />
                        ) : (
                          treatment.name
                        )}
                      </h3>
                      {treatment.duration && (
                        <Badge variant="secondary">{treatment.duration}</Badge>
                      )}
                    </div>

                    {/* Treatment Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {treatment.description && (
                        <div>
                          <Label className="text-muted-foreground">
                            Description
                          </Label>
                          {editingId === treatment.id ? (
                            <Textarea
                              value={editForm.description}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  description: e.target.value,
                                })
                              }
                              className="mt-1"
                              rows={2}
                            />
                          ) : (
                            <p className="font-medium mt-1">
                              {treatment.description}
                            </p>
                          )}
                        </div>
                      )}
                      {treatment.instructions && (
                        <div>
                          <Label className="text-muted-foreground">
                            Instructions
                          </Label>
                          {editingId === treatment.id ? (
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
                            <p className="font-medium mt-1">
                              {treatment.instructions}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Patient Info */}
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground pt-2 border-t">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>
                          {treatment.visit?.patient.firstName}{" "}
                          {treatment.visit?.patient.lastName}
                        </span>
                      </div>
                      {treatment.visit?.assignedStaff && (
                        <div>
                          Staff: {treatment.visit.assignedStaff.firstName}{" "}
                          {treatment.visit.assignedStaff.lastName}
                        </div>
                      )}
                      <div>
                        Created:{" "}
                        {new Date(treatment.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    {editingId === treatment.id ? (
                      <>
                        <Button
                          onClick={() => saveEdit(treatment.id)}
                          size="sm"
                          variant="ghost"
                          className="text-green-600 hover:text-green-800"
                        >
                          Save
                        </Button>
                        <Button
                          onClick={cancelEdit}
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          onClick={() => startEditing(treatment)}
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit treatment"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => onDelete(treatment.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-800"
                          title="Delete treatment"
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
