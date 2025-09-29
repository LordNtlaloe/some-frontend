// components/TreatmentPatterns.tsx
import { useState } from "react";
import { Brain, TrendingUp, Edit, Trash2, Plus, User } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface TreatmentPatternsProps {
  patterns: any[];
  onCreate: (data: any) => void;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
}

export function TreatmentPatterns({
  patterns,
  onCreate,
  onUpdate,
  onDelete,
}: TreatmentPatternsProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    patientId: "",
    patternType: "",
    description: "",
    frequency: "",
    confidence: 0,
    isActive: true,
  });

  const startEditing = (pattern: any) => {
    setEditingId(pattern.id);
    setFormData({
      patientId: pattern.patientId,
      patternType: pattern.patternType,
      description: pattern.description,
      frequency: pattern.frequency || "",
      confidence: pattern.confidence,
      isActive: pattern.isActive,
    });
  };

  const saveEdit = async (id: string) => {
    await onUpdate(id, formData);
    setEditingId(null);
    resetForm();
  };

  const cancelEdit = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      patientId: "",
      patternType: "",
      description: "",
      frequency: "",
      confidence: 0,
      isActive: true,
    });
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await saveEdit(editingId);
    } else {
      await onCreate(formData);
      resetForm();
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "text-green-600";
    if (confidence >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getConfidenceVariant = (confidence: number) => {
    if (confidence >= 80) return "default";
    if (confidence >= 60) return "secondary";
    return "destructive";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Treatment Patterns
          </h2>
          <p className="text-muted-foreground">
            AI-detected patterns in patient treatments and outcomes
          </p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Pattern
        </Button>
      </div>

      {/* Pattern Form */}
      {(showForm || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Pattern" : "New Treatment Pattern"}
            </CardTitle>
            <CardDescription>
              {editingId
                ? "Update the treatment pattern details"
                : "Add a new detected treatment pattern"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patientId">Patient ID *</Label>
                  <Input
                    id="patientId"
                    value={formData.patientId}
                    onChange={(e) =>
                      setFormData({ ...formData, patientId: e.target.value })
                    }
                    required
                    placeholder="Enter patient ID"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="patternType">Pattern Type *</Label>
                  <Select
                    value={formData.patternType}
                    onValueChange={(value) =>
                      setFormData({ ...formData, patternType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select pattern type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEDICATION_RESPONSE">
                        Medication Response
                      </SelectItem>
                      <SelectItem value="TREATMENT_EFFECTIVENESS">
                        Treatment Effectiveness
                      </SelectItem>
                      <SelectItem value="SIDE_EFFECTS">Side Effects</SelectItem>
                      <SelectItem value="COMPLIANCE">
                        Compliance Pattern
                      </SelectItem>
                      <SelectItem value="RECURRENCE">
                        Recurrence Pattern
                      </SelectItem>
                      <SelectItem value="SEASONAL">Seasonal Pattern</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confidence">Confidence Level *</Label>
                  <div className="space-y-2">
                    <Input
                      id="confidence"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.confidence}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confidence: Number(e.target.value),
                        })
                      }
                      required
                    />
                    <Progress value={formData.confidence} className="w-full" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="frequency">Frequency</Label>
                  <Input
                    id="frequency"
                    value={formData.frequency}
                    onChange={(e) =>
                      setFormData({ ...formData, frequency: e.target.value })
                    }
                    placeholder="e.g., Weekly, Monthly"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                  rows={3}
                  placeholder="Describe the treatment pattern..."
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isActive: checked as boolean })
                  }
                />
                <Label htmlFor="isActive" className="text-sm font-normal">
                  Active pattern
                </Label>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={cancelEdit}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingId ? "Update Pattern" : "Create Pattern"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Patterns Grid */}
      <div className="grid gap-4">
        {patterns.map((pattern) => (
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
                <div className="flex-1 space-y-3">
                  {/* Header */}
                  <div className="flex items-center space-x-3">
                    <Brain className="w-5 h-5 text-blue-600" />
                    <div>
                      <h3 className="font-semibold">
                        {pattern.patternType.replace(/_/g, " ")}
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
                  <p className="text-sm text-muted-foreground">
                    {pattern.description}
                  </p>

                  {/* Patient Info */}
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground pt-2 border-t">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>
                        {pattern.patient?.firstName} {pattern.patient?.lastName}
                        {pattern.patient?.age && `, ${pattern.patient.age}`}
                        {pattern.patient?.gender &&
                          `, ${pattern.patient.gender}`}
                      </span>
                    </div>
                    <div>
                      Detected:{" "}
                      {new Date(pattern.detectedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-2 ml-4">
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
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {patterns.length === 0 && !showForm && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No patterns detected</h3>
            <p className="text-muted-foreground text-center mb-4">
              Start by adding treatment patterns or wait for AI detection
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add First Pattern
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
