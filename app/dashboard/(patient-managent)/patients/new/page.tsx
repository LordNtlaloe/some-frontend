"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Shield,
  Droplets,
} from "lucide-react";

export default function NewPatientPage() {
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
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const findUserByEmail = async () => {
    if (!userEmail) {
      setError("Please enter a user email");
      return;
    }

    try {
      const response = await fetch(`/api/users?email=${userEmail}`);
      const data = await response.json();

      if (response.ok && data.users.length > 0) {
        const user = data.users[0];
        setFormData((prev) => ({ ...prev, userId: user.id }));
        setError("");
      } else {
        setError("User not found with this email");
      }
    } catch (error) {
      setError("Error finding user");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!formData.userId) {
      setError("Please find and select a user first");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          age: parseInt(formData.age),
          dateOfBirth: new Date(formData.dateOfBirth).toISOString(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push("/patients");
      } else {
        setError(data.error || "Failed to create patient");
      }
    } catch (error) {
      setError("An error occurred while creating patient");
    } finally {
      setLoading(false);
    }
  };

  const bloodTypes = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
  const genders = ["Male", "Female", "Other"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/patients">
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Add New Patient
            </h1>
            <p className="text-gray-600">
              Create a new patient healthcare profile
            </p>
          </div>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl">Patient Information</CardTitle>
            <CardDescription className="text-blue-100">
              Enter the patient&apos;s personal and medical details
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* User Selection */}
              <div className="space-y-4">
                <Label htmlFor="userEmail" className="text-lg font-semibold">
                  Link to User Account
                </Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="userEmail"
                      type="email"
                      placeholder="patient@example.com"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="pl-10 h-12 text-lg border-2"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={findUserByEmail}
                    className="h-12 px-6"
                  >
                    Find User
                  </Button>
                </div>
                {formData.userId && (
                  <Alert className="bg-green-50 border-green-200">
                    <AlertDescription className="text-green-800 font-medium">
                      ✓ User found and linked to this patient profile
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="firstName" className="font-semibold">
                    First Name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="firstName"
                      name="firstName"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="pl-10 h-12 text-lg border-2"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="lastName" className="font-semibold">
                    Last Name
                  </Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="h-12 text-lg border-2"
                    required
                  />
                </div>
              </div>

              {/* Demographics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="dateOfBirth" className="font-semibold">
                    Date of Birth
                  </Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className="h-12 text-lg border-2"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="age" className="font-semibold">
                    Age
                  </Label>
                  <Input
                    id="age"
                    name="age"
                    type="number"
                    placeholder="30"
                    value={formData.age}
                    onChange={handleChange}
                    className="h-12 text-lg border-2"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="gender" className="font-semibold">
                    Gender
                  </Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) =>
                      handleSelectChange("gender", value)
                    }
                  >
                    <SelectTrigger className="h-12 text-lg border-2">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {genders.map((gender) => (
                        <SelectItem key={gender} value={gender}>
                          {gender}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="contactInfo" className="font-semibold">
                    Contact Info
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="contactInfo"
                      name="contactInfo"
                      placeholder="Phone number"
                      value={formData.contactInfo}
                      onChange={handleChange}
                      className="pl-10 h-12 text-lg border-2"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="emergencyContact" className="font-semibold">
                    Emergency Contact
                  </Label>
                  <Input
                    id="emergencyContact"
                    name="emergencyContact"
                    placeholder="Emergency contact details"
                    value={formData.emergencyContact}
                    onChange={handleChange}
                    className="h-12 text-lg border-2"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-3">
                <Label htmlFor="address" className="font-semibold">
                  Address
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="address"
                    name="address"
                    placeholder="Full address"
                    value={formData.address}
                    onChange={handleChange}
                    className="pl-10 h-12 text-lg border-2"
                  />
                </div>
              </div>

              {/* Medical Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="bloodType" className="font-semibold">
                    Blood Type
                  </Label>
                  <Select
                    value={formData.bloodType}
                    onValueChange={(value) =>
                      handleSelectChange("bloodType", value)
                    }
                  >
                    <SelectTrigger className="h-12 text-lg border-2">
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                    <SelectContent>
                      {bloodTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          <div className="flex items-center gap-2">
                            <Droplets className="h-4 w-4" />
                            {type}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="allergies" className="font-semibold">
                    Allergies
                  </Label>
                  <Input
                    id="allergies"
                    name="allergies"
                    placeholder="List any allergies"
                    value={formData.allergies}
                    onChange={handleChange}
                    className="h-12 text-lg border-2"
                  />
                </div>
              </div>

              {/* Medical History */}
              <div className="space-y-3">
                <Label htmlFor="chronicConditions" className="font-semibold">
                  Chronic Conditions
                </Label>
                <Textarea
                  id="chronicConditions"
                  name="chronicConditions"
                  placeholder="Any chronic medical conditions..."
                  value={formData.chronicConditions}
                  onChange={handleChange}
                  className="min-h-[100px] text-lg border-2 resize-vertical"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="medicalHistory" className="font-semibold">
                  Medical History
                </Label>
                <Textarea
                  id="medicalHistory"
                  name="medicalHistory"
                  placeholder="Relevant medical history, previous treatments, surgeries..."
                  value={formData.medicalHistory}
                  onChange={handleChange}
                  className="min-h-[100px] text-lg border-2 resize-vertical"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-6 border-t">
                <Link href="/patients" className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full h-12 text-lg"
                    type="button"
                  >
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  className="flex-1 h-12 text-lg bg-blue-600 hover:bg-blue-700"
                  disabled={loading}
                >
                  {loading ? "Creating Patient..." : "Create Patient Profile"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
