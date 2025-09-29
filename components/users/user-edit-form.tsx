// components/users/user-edit-form.tsx
import { useState } from "react";
import { User } from "@/types/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface UserEditFormProps {
  user: User | null;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function UserEditForm({
  user,
  onSubmit,
  onCancel,
}: UserEditFormProps) {
  const [formData, setFormData] = useState({
    email: user?.email || "",
    name: user?.name || "",
    role: user?.role || "PATIENT",
    isVerified: user?.isVerified || false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const roles = ["ADMIN", "DOCTOR", "NURSE", "STAFF", "PATIENT"];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Display Name</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Optional display name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">User Role *</Label>
          <Select
            value={formData.role}
            onValueChange={(value) => handleSelectChange("role", value)}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            checked={formData.isVerified}
            onCheckedChange={(checked) =>
              handleSwitchChange("isVerified", checked)
            }
          />
          <Label htmlFor="isVerified">Verified Account</Label>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Update User</Button>
      </div>
    </form>
  );
}
