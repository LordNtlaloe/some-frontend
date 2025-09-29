// components/dashboard/VisitTrendsChart.tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';

interface VisitTrendsChartProps {
  timeRange: string;
  loading?: boolean;
}

interface VisitTrendsData {
  date: string;
  visits: number;
  appointments: number;
}

export function VisitTrendsChart({ timeRange, loading = false }: VisitTrendsChartProps) {
  const [data, setData] = useState<VisitTrendsData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchVisitTrends() {
      try {
        const response = await fetch(`/api/analytics/visit-trends?timeRange=${timeRange}`);
        if (!response.ok) throw new Error('Failed to fetch visit trends');
        const result = await response.json();
        setData(result.trends || result.data || []);
      } catch (error) {
        console.error('Error fetching visit trends:', error);
        setData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchVisitTrends();
  }, [timeRange]);

  if (isLoading || loading) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Visit Trends</CardTitle>
          <CardDescription>Loading visit data...</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading chart...</div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Visit Trends
          </CardTitle>
          <CardDescription>No data available for the selected period</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">No data available</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Visit Trends
            </CardTitle>
            <CardDescription>
              Daily visits and appointments over the {timeRange}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '6px'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="visits" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#1d4ed8' }}
            />
            <Line 
              type="monotone" 
              dataKey="appointments" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-6 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Visits</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span>Appointments</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}