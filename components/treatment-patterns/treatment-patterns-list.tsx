// components/TreatmentPatternsList.tsx
import { useState } from "react";
import {
  Search,
  Filter,
  Edit,
  Trash2,
  Brain,
  User,
  Calendar,
  Target,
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
import { Checkbox } from "@/components/ui/checkbox";

interface TreatmentPatternsListProps {
  patterns: any[];
  loading: boolean;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
}

export function TreatmentPatternsList({
  patterns,
  loading,
  onUpdate,
  onDelete,
}: TreatmentPatternsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const startEditing = (pattern: any) => {
    setEditingId(pattern.id);
    setEditForm({
      patternType: pattern.patternType,
      description: pattern.description,
      frequency: pattern.frequency || "",
      confidence: pattern.confidence,
      isActive: pattern.isActive,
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

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (confidence >= 60)
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getConfidenceVariant = (confidence: number) => {
    if (confidence >= 80) return "default";
    if (confidence >= 60) return "secondary";
    return "destructive";
  };

  const filteredPatterns = patterns.filter((pattern) => {
    const matchesSearch =
      pattern.patternType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pattern.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pattern.patient?.firstName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      pattern.patient?.lastName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "all" || pattern.patternType === filterType;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && pattern.isActive) ||
      (filterStatus === "inactive" && !pattern.isActive);

    return matchesSearch && matchesType && matchesStatus;
  });

  const uniqueTypes = Array.from(
    new Set(patterns.map((pattern) => pattern.patternType))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading treatment patterns...</p>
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
            placeholder="Search by pattern type, description, or patient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="text-muted-foreground w-4 h-4" />
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Pattern Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {uniqueTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Patterns Grid */}
      {filteredPatterns.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Brain className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No patterns found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || filterType !== "all" || filterStatus !== "all"
                ? "Try changing your search or filter criteria"
                : "No treatment patterns have been detected yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredPatterns.map((pattern) => (
            <Card
              key={pattern.id}
              className={
                pattern.isActive
                  ? "border-l-4 border-l-blue-500"
                  : "border-l-4 border-l-gray-300"
              }
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <div>
                        <h3 className="text-lg font-semibold capitalize">
                          {editingId === pattern.id ? (
                            <Input
                              value={editForm.patternType}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  patternType: e.target.value,
                                })
                              }
                              className="w-64"
                            />
                          ) : (
                            pattern.patternType.replace(/_/g, " ")
                          )}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant={getConfidenceVariant(pattern.confidence)}
                          >
                            {pattern.confidence}% confidence
                          </Badge>
                          <Badge
                            variant={pattern.isActive ? "default" : "secondary"}
                          >
                            {pattern.isActive ? "Active" : "Inactive"}
                          </Badge>
                          {pattern.frequency && (
                            <Badge variant="outline">{pattern.frequency}</Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <Label className="text-muted-foreground">
                        Description
                      </Label>
                      {editingId === pattern.id ? (
                        <Textarea
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              description: e.target.value,
                            })
                          }
                          className="mt-1"
                          rows={3}
                        />
                      ) : (
                        <p className="font-medium mt-1">
                          {pattern.description}
                        </p>
                      )}
                    </div>

                    {/* Additional Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {editingId === pattern.id && (
                        <div className="space-y-2">
                          <Label htmlFor="frequency">Frequency</Label>
                          <Input
                            id="frequency"
                            value={editForm.frequency}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                frequency: e.target.value,
                              })
                            }
                            placeholder="e.g., Weekly, Monthly"
                          />
                        </div>
                      )}
                      {editingId === pattern.id && (
                        <div className="space-y-2">
                          <Label htmlFor="confidence">Confidence</Label>
                          <Input
                            id="confidence"
                            type="number"
                            min="0"
                            max="100"
                            value={editForm.confidence}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                confidence: parseInt(e.target.value),
                              })
                            }
                          />
                        </div>
                      )}
                    </div>

                    {editingId === pattern.id && (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="isActive"
                          checked={editForm.isActive}
                          onCheckedChange={(checked) =>
                            setEditForm({
                              ...editForm,
                              isActive: checked as boolean,
                            })
                          }
                        />
                        <Label
                          htmlFor="isActive"
                          className="text-sm font-normal"
                        >
                          Active pattern
                        </Label>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>
                          {pattern.patient?.firstName}{" "}
                          {pattern.patient?.lastName}
                          {pattern.patient?.age && `, ${pattern.patient.age}`}
                          {pattern.patient?.gender &&
                            `, ${pattern.patient.gender}`}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Detected:{" "}
                          {new Date(pattern.detectedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    {editingId === pattern.id ? (
                      <>
                        <Button
                          onClick={() => saveEdit(pattern.id)}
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
                          onClick={() => startEditing(pattern)}
                          size="sm"
                          variant="ghost"
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit pattern"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => onDelete(pattern.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-800"
                          title="Delete pattern"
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
