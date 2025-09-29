// components/patients/patient-vitals.tsx
import { VitalSign } from "@/types/patients";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PatientVitalsProps {
  vitals: VitalSign[];
}

export default function PatientVitals({ vitals }: PatientVitalsProps) {
  if (!vitals || vitals.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          <div className="flex flex-col items-center space-y-2">
            <svg
              className="w-12 h-12 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 7h6m-6 10h6m-6-4h6m-3-8v16"
              />
            </svg>
            <h3 className="font-medium">No Vital Signs Recorded</h3>
            <p className="text-sm">
              No vital sign measurements available for this patient
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getBloodPressureStatus = (bp: string) => {
    const [systolic, diastolic] = bp.split("/").map(Number);
    if (systolic < 90 || diastolic < 60)
      return { status: "low", variant: "secondary" as const };
    if (systolic > 140 || diastolic > 90)
      return { status: "high", variant: "destructive" as const };
    return { status: "normal", variant: "default" as const };
  };

  const getHeartRateStatus = (hr: number) => {
    if (hr < 60) return { status: "low", variant: "secondary" as const };
    if (hr > 100) return { status: "high", variant: "destructive" as const };
    return { status: "normal", variant: "default" as const };
  };

  const getTemperatureStatus = (temp: number) => {
    if (temp < 36.1) return { status: "low", variant: "secondary" as const };
    if (temp > 37.5) return { status: "high", variant: "destructive" as const };
    return { status: "normal", variant: "default" as const };
  };

  const getOxygenStatus = (o2: number) => {
    if (o2 < 95) return { status: "low", variant: "destructive" as const };
    if (o2 < 97) return { status: "borderline", variant: "secondary" as const };
    return { status: "normal", variant: "default" as const };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Vital Signs</h3>
        <Badge variant="outline" className="px-3 py-1">
          {vitals.length} Recording{vitals.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      <div className="space-y-4">
        {vitals.map((vital) => {
          const bpStatus = getBloodPressureStatus(vital.bloodPressure);
          const hrStatus = getHeartRateStatus(vital.heartRate);
          const tempStatus = getTemperatureStatus(vital.temperature);
          const o2Status = getOxygenStatus(vital.oxygenSaturation);

          return (
            <Card key={vital.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {new Date(vital.recordedAt).toLocaleDateString()}
                    </CardTitle>
                    <CardDescription>
                      Recorded at{" "}
                      {new Date(vital.recordedAt).toLocaleTimeString()}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">Vitals</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Blood Pressure */}
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {vital.bloodPressure}
                    </div>
                    <div className="text-sm text-blue-600 mb-1">
                      Blood Pressure
                    </div>
                    <Badge variant={bpStatus.variant} className="text-xs">
                      {bpStatus.status.toUpperCase()}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      mmHg
                    </div>
                  </div>

                  {/* Heart Rate */}
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {vital.heartRate}
                    </div>
                    <div className="text-sm text-red-600 mb-1">Heart Rate</div>
                    <Badge variant={hrStatus.variant} className="text-xs">
                      {hrStatus.status.toUpperCase()}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      bpm
                    </div>
                  </div>

                  {/* Temperature */}
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {vital.temperature}°
                    </div>
                    <div className="text-sm text-orange-600 mb-1">
                      Temperature
                    </div>
                    <Badge variant={tempStatus.variant} className="text-xs">
                      {tempStatus.status.toUpperCase()}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      Celsius
                    </div>
                  </div>

                  {/* Oxygen Saturation */}
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {vital.oxygenSaturation}%
                    </div>
                    <div className="text-sm text-green-600 mb-1">
                      O2 Saturation
                    </div>
                    <Badge variant={o2Status.variant} className="text-xs">
                      {o2Status.status.toUpperCase()}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      SpO2
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Respiratory Rate:</span>{" "}
                      {vital.respiratoryRate} breaths/min
                    </div>
                    <div className="text-right text-muted-foreground">
                      Recorded: {new Date(vital.recordedAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Vital Signs Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Vital Signs Summary</CardTitle>
          <CardDescription>
            Overview of recent vital sign measurements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-bold">
                {vitals[0]?.bloodPressure || "--/--"}
              </div>
              <div className="text-sm text-muted-foreground">Latest BP</div>
            </div>
            <div>
              <div className="text-lg font-bold">
                {vitals[0]?.heartRate || "--"}
              </div>
              <div className="text-sm text-muted-foreground">Latest HR</div>
            </div>
            <div>
              <div className="text-lg font-bold">
                {vitals[0]?.temperature ? `${vitals[0].temperature}°` : "--"}
              </div>
              <div className="text-sm text-muted-foreground">Latest Temp</div>
            </div>
            <div>
              <div className="text-lg font-bold">
                {vitals[0]?.oxygenSaturation
                  ? `${vitals[0].oxygenSaturation}%`
                  : "--"}
              </div>
              <div className="text-sm text-muted-foreground">Latest O2</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
