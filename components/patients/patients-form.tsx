// components/patients/patients-form.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  isVerified: boolean;
}

interface CreatePatientFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function CreatePatientForm({
  onSubmit,
  onCancel,
}: CreatePatientFormProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    userId: "",
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    age: "",
    gender: "",
    contactInfo: "",
    address: "",
    emergencyContact: "",
    bloodType: "",
    allergies: "",
    chronicConditions: "",
    medicalHistory: "",
  });

  // Fetch users on component mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log("Fetching users from /api/users...");

        const response = await fetch("/api/users?role=PATIENT");

        if (!response.ok) {
          throw new Error(
            `Failed to fetch users: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("Users API response:", data);

        // Handle different response structures
        let usersArray: User[] = [];

        if (Array.isArray(data)) {
          // If response is directly an array
          usersArray = data;
        } else if (data && Array.isArray(data.users)) {
          // If response has { users: [] } structure
          usersArray = data.users;
        } else if (data && data.data && Array.isArray(data.data)) {
          // If response has { data: [] } structure
          usersArray = data.data;
        } else {
          console.warn("Unexpected API response structure:", data);
          usersArray = [];
        }

        setUsers(usersArray);
      } catch (error) {
        console.error("Error fetching users:", error);
        setError(
          error instanceof Error ? error.message : "Failed to load users"
        );
        setUsers([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Auto-populate form when user is selected
  const handleUserSelect = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    setSelectedUser(user || null);

    if (user) {
      // Extract first and last name from user's name
      const nameParts = user.name?.split(" ") || [];
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      setFormData((prev) => ({
        ...prev,
        userId: user.id,
        firstName: firstName,
        lastName: lastName,
        contactInfo: user.email, // Auto-populate with user's email
        // Keep existing values for other fields if they were already filled
      }));
    } else {
      // Clear user-related fields if no user selected
      setFormData((prev) => ({
        ...prev,
        userId: "",
        firstName: prev.firstName, // Keep manually entered first name
        lastName: prev.lastName, // Keep manually entered last name
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.userId) {
      alert("Please select a user");
      return;
    }

    if (!formData.firstName || !formData.lastName) {
      alert("Please fill in first and last name");
      return;
    }

    onSubmit({
      ...formData,
      age: parseInt(formData.age),
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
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

  // Calculate age from date of birth
  const handleDateOfBirthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dob = e.target.value;
    setFormData((prev) => ({
      ...prev,
      dateOfBirth: dob,
    }));

    // Auto-calculate age if date of birth is provided
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }

      setFormData((prev) => ({
        ...prev,
        age: age > 0 ? age.toString() : "0",
      }));
    }
  };

  // Clear user selection and reset user-related fields
  const clearUserSelection = () => {
    setSelectedUser(null);
    setFormData((prev) => ({
      ...prev,
      userId: "",
      // Keep manually entered values for first/last name and contact
    }));
  };

  // Safe users array for rendering
  const safeUsers = Array.isArray(users) ? users : [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* User Selection Section */}
        <div className="md:col-span-2 space-y-3 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between">
            <Label htmlFor="userId" className="text-base">
              Select User Account *
            </Label>
            {selectedUser && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearUserSelection}
                className="h-8 text-xs"
              >
                Change User
              </Button>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!selectedUser ? (
            <Select
              onValueChange={handleUserSelect}
              required
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    loading
                      ? "Loading users..."
                      : error
                      ? "Error loading users"
                      : "Select a user account"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {safeUsers.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {user.name || user.email}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {user.email} {user.name && `• ${user.name}`}
                      </span>
                      {!user.name && (
                        <Badge variant="outline" className="mt-1 text-xs">
                          Name not set
                        </Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
                {safeUsers.length === 0 && !loading && !error && (
                  <SelectItem value="no-users" disabled>
                    No patient users available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          ) : (
            <div className="p-3 bg-background border rounded-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {selectedUser.name || selectedUser.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.email}
                  </p>
                </div>
                <Badge variant="secondary">Selected</Badge>
              </div>
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            Selecting a user will automatically populate name and contact
            information
          </p>
        </div>

        {/* Personal Information */}
        <div className="md:col-span-2">
          <h3 className="text-lg font-medium mb-4">Personal Information</h3>
        </div>

        <div className="space-y-2">
          <Label htmlFor="firstName">
            First Name *
            {selectedUser && (
              <Badge variant="outline" className="ml-2 text-xs">
                Auto-filled
              </Badge>
            )}
          </Label>
          <Input
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            placeholder="First name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">
            Last Name *
            {selectedUser && (
              <Badge variant="outline" className="ml-2 text-xs">
                Auto-filled
              </Badge>
            )}
          </Label>
          <Input
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            placeholder="Last name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateOfBirth">Date of Birth *</Label>
          <Input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={handleDateOfBirthChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="age">Age *</Label>
          <Input
            id="age"
            name="age"
            type="number"
            value={formData.age}
            onChange={handleChange}
            required
            min="0"
            max="120"
            readOnly // Make it read-only since it's auto-calculated
            className="bg-muted/50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="gender">Gender *</Label>
          <Select
            onValueChange={(value) => handleSelectChange("gender", value)}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
              <SelectItem value="Prefer not to say">
                Prefer not to say
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contactInfo">
            Contact Info *
            {selectedUser && (
              <Badge variant="outline" className="ml-2 text-xs">
                Auto-filled
              </Badge>
            )}
          </Label>
          <Input
            id="contactInfo"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            required
            placeholder="Email or phone number"
          />
        </div>

        {/* Additional Information */}
        <div className="md:col-span-2 mt-4">
          <h3 className="text-lg font-medium mb-4">Additional Information</h3>
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Street address, city, state, zip code"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bloodType">Blood Type</Label>
          <Select
            onValueChange={(value) => handleSelectChange("bloodType", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Blood Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A+">A+</SelectItem>
              <SelectItem value="A-">A-</SelectItem>
              <SelectItem value="B+">B+</SelectItem>
              <SelectItem value="B-">B-</SelectItem>
              <SelectItem value="AB+">AB+</SelectItem>
              <SelectItem value="AB-">AB-</SelectItem>
              <SelectItem value="O+">O+</SelectItem>
              <SelectItem value="O-">O-</SelectItem>
              <SelectItem value="Unknown">Unknown</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="emergencyContact">Emergency Contact</Label>
          <Input
            id="emergencyContact"
            name="emergencyContact"
            value={formData.emergencyContact}
            onChange={handleChange}
            placeholder="Name and phone number"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="allergies">Allergies</Label>
          <Textarea
            id="allergies"
            name="allergies"
            value={formData.allergies}
            onChange={handleChange}
            rows={2}
            placeholder="List any known allergies (e.g., Penicillin, Peanuts)"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="chronicConditions">Chronic Conditions</Label>
          <Textarea
            id="chronicConditions"
            name="chronicConditions"
            value={formData.chronicConditions}
            onChange={handleChange}
            rows={2}
            placeholder="List any chronic conditions (e.g., Diabetes, Hypertension)"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="medicalHistory">Medical History</Label>
          <Textarea
            id="medicalHistory"
            name="medicalHistory"
            value={formData.medicalHistory}
            onChange={handleChange}
            rows={3}
            placeholder="Previous surgeries, major illnesses, family medical history"
          />
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading || !formData.userId}
          className="min-w-24"
        >
          {loading ? "Loading..." : "Create Patient"}
        </Button>
      </div>
    </form>
  );
}
