// components/staff/create-staff-form.tsx
import { useState, useEffect } from "react";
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

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  isVerified: boolean;
}

interface CreateStaffFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function CreateStaffForm({
  onSubmit,
  onCancel,
}: CreateStaffFormProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    userId: "",
    firstName: "",
    lastName: "",
    department: "",
    specialization: "",
    licenseNumber: "",
    contactInfo: "",
    isActive: true,
  });

  const departments = [
    "Cardiology",
    "Neurology",
    "Pediatrics",
    "Surgery",
    "Emergency",
    "Radiology",
    "Pharmacy",
    "Laboratory",
    "Administration",
  ];

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/users");

        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        const data = await response.json();
        console.log("API Response:", data);

        // Extract users from the response object
        const usersData = data.users || [];
        console.log("Users data:", usersData);

        setUsers(usersData);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.userId) {
      alert("Please select a user");
      return;
    }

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

    // Auto-populate name when user is selected
    if (name === "userId" && value) {
      const selectedUser = users.find((user) => user.id === value);
      if (selectedUser) {
        const nameParts = selectedUser.name
          ? selectedUser.name.split(" ")
          : [selectedUser.email];
        setFormData((prev) => ({
          ...prev,
          firstName: nameParts[0] || "",
          lastName: nameParts.slice(1).join(" ") || "",
          contactInfo: selectedUser.email,
        }));
      }
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  // Get user role display name
  const getUserRoleDisplay = (user: User) => {
    const roleMap: { [key: string]: string } = {
      ADMIN: "Administrator",
      DOCTOR: "Doctor",
      NURSE: "Nurse",
      RECEPTIONIST: "Receptionist",
      PHARMASIST: "Pharmacist",
    };
    return roleMap[user.role] || user.role;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* User Selection */}
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="userId">Select User Account *</Label>
          <Select
            value={formData.userId}
            onValueChange={(value) => handleSelectChange("userId", value)}
            required
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={loading ? "Loading users..." : "Select a user"}
              />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {user.name || user.email}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {user.email} • {getUserRoleDisplay(user)}
                      {!user.isVerified && " • Unverified"}
                    </span>
                  </div>
                </SelectItem>
              ))}
              {users.length === 0 && !loading && (
                <SelectItem value="no-users" disabled>
                  No users available
                </SelectItem>
              )}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            {users.length} user(s) loaded
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="firstName">First Name *</Label>
          <Input
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            placeholder="Enter first name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name *</Label>
          <Input
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            placeholder="Enter last name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">Department *</Label>
          <Select
            value={formData.department}
            onValueChange={(value) => handleSelectChange("department", value)}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="specialization">Specialization</Label>
          <Input
            id="specialization"
            name="specialization"
            value={formData.specialization}
            onChange={handleChange}
            placeholder="e.g., Pediatric Surgery, Cardiology, etc."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="licenseNumber">License Number</Label>
          <Input
            id="licenseNumber"
            name="licenseNumber"
            value={formData.licenseNumber}
            onChange={handleChange}
            placeholder="Professional license number"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contactInfo">Contact Info *</Label>
          <Input
            id="contactInfo"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            required
            placeholder="Email or phone number"
          />
        </div>

        <div className="md:col-span-2 flex items-center space-x-2">
          <Switch
            checked={formData.isActive}
            onCheckedChange={(checked) =>
              handleSwitchChange("isActive", checked)
            }
          />
          <Label htmlFor="isActive">Active Staff Member</Label>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading || !formData.userId}>
          {loading ? "Loading..." : "Create Staff"}
        </Button>
      </div>
    </form>
  );
}
