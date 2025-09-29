// components/dashboard/MedicationUsageChart.tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Pill } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MedicationUsageChartProps {
  loading?: boolean;
}

interface MedicationData {
  medication: string;
  prescriptions: number;
  activePatients: number;
}

export function MedicationUsageChart({ loading = false }: MedicationUsageChartProps) {
  const [data, setData] = useState<MedicationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchMedicationData() {
      try {
        const response = await fetch('/api/analytics/medication-usage');
        if (!response.ok) throw new Error('Failed to fetch medication data');
        const result = await response.json();
        setData(result.medications || result.data || []);
      } catch (error) {
        console.error('Error fetching medication data:', error);
        setData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMedicationData();
  }, []);

  if (isLoading || loading) {
    return (
      <Card className="col-span-4 lg:col-span-2">
        <CardHeader>
          <CardTitle>Medication Usage</CardTitle>
          <CardDescription>Loading medication data...</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading chart...</div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card className="col-span-4 lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Pill className="h-5 w-5" />
            Top Medications
          </CardTitle>
          <CardDescription>No medication data available</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">No data available</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-4 lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="h-5 w-5" />
          Top Medications
        </CardTitle>
        <CardDescription>
          Most prescribed medications
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis type="number" />
            <YAxis 
              dataKey="medication" 
              type="category" 
              width={80}
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '6px'
              }}
            />
            <Bar 
              dataKey="prescriptions" 
              fill="#10b981" 
              radius={[0, 4, 4, 0]}
              name="Prescriptions"
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}