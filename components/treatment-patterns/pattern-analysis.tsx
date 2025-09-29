// components/PatternAnalysis.tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Target, Activity, Users, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface PatternAnalysisProps {
  patterns: any[];
}

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#6b7280",
];

// Define proper types for Recharts with index signature
interface PieChartData {
  name: string;
  value: number;
  color: string;
  [key: string]: any; // Index signature to satisfy Recharts
}

interface ConfidenceRange {
  range: string;
  count: number;
  [key: string]: any;
}

interface MonthlyTrendData {
  month: string;
  patterns: number;
  active: number;
  [key: string]: any;
}

// Custom label renderer for Pie chart
const renderCustomizedLabel = (props: any) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, percent, name } = props;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize={12}
      fontWeight="bold"
    >
      {`${name} (${(percent * 100).toFixed(0)}%)`}
    </text>
  );
};

export function PatternAnalysis({ patterns }: PatternAnalysisProps) {
  const getAnalysisData = () => {
    // Pattern type distribution
    const patternTypeDistribution: PieChartData[] = Object.entries(
      patterns.reduce((acc, pattern) => {
        acc[pattern.patternType] = (acc[pattern.patternType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value], index) => ({
      name: name.replace(/_/g, " "),
      value: value as number,
      color: COLORS[index % COLORS.length],
    }));

    // Confidence analysis
    const confidenceRanges: ConfidenceRange[] = [
      {
        range: "High (80-100%)",
        count: patterns.filter((p) => p.confidence >= 80).length,
      },
      {
        range: "Medium (60-79%)",
        count: patterns.filter((p) => p.confidence >= 60 && p.confidence < 80)
          .length,
      },
      {
        range: "Low (0-59%)",
        count: patterns.filter((p) => p.confidence < 60).length,
      },
    ];

    // Active vs Inactive
    const statusDistribution: PieChartData[] = [
      {
        name: "Active",
        value: patterns.filter((p) => p.isActive).length,
        color: "#10b981",
      },
      {
        name: "Inactive",
        value: patterns.filter((p) => !p.isActive).length,
        color: "#6b7280",
      },
    ];

    // Monthly detection trend
    const monthlyTrend: MonthlyTrendData[] = Array.from(
      { length: 6 },
      (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toLocaleString("default", {
          month: "short",
          year: "numeric",
        });
        const monthPatterns = patterns.filter((p) => {
          const patternDate = new Date(p.detectedAt);
          return (
            patternDate.getMonth() === date.getMonth() &&
            patternDate.getFullYear() === date.getFullYear()
          );
        });
        return {
          month: monthKey,
          patterns: monthPatterns.length,
          active: monthPatterns.filter((p) => p.isActive).length,
        };
      }
    ).reverse();

    return {
      patternTypeDistribution,
      confidenceRanges,
      statusDistribution,
      monthlyTrend,
    };
  };

  const analysis = getAnalysisData();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Patterns
            </CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patterns.length}</div>
            <p className="text-xs text-muted-foreground">
              AI-detected patterns
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Patterns
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {patterns.filter((p) => p.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">Currently relevant</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Confidence
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(
                patterns.reduce((sum, p) => sum + p.confidence, 0) /
                  patterns.length || 0
              ).toFixed(1)}
              %
            </div>
            <p className="text-xs text-muted-foreground">Analysis confidence</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Unique Patients
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(patterns.map((p) => p.patientId)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              Patients with patterns
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Pattern Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Pattern Type Distribution</CardTitle>
            <CardDescription>
              Breakdown of detected pattern types
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analysis.patternTypeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analysis.patternTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value} patterns`, "Count"]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Confidence Levels */}
        <Card>
          <CardHeader>
            <CardTitle>Confidence Levels</CardTitle>
            <CardDescription>
              Distribution of pattern confidence scores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analysis.confidenceRanges}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" name="Patterns" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Pattern Status</CardTitle>
            <CardDescription>Active vs inactive patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analysis.statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analysis.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value} patterns`, "Count"]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Detection Trend</CardTitle>
            <CardDescription>
              Pattern detection over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analysis.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="patterns" fill="#3b82f6" name="Total Patterns" />
                <Bar dataKey="active" fill="#10b981" name="Active Patterns" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Pattern Types Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Pattern Types Breakdown</CardTitle>
          <CardDescription>
            Detailed view of all detected pattern types
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {analysis.patternTypeDistribution.map((type, index) => (
              <div
                key={type.name}
                className="text-center p-4 border rounded-lg"
              >
                <div
                  className="w-3 h-3 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: type.color }}
                />
                <div className="text-2xl font-bold">{type.value}</div>
                <div className="text-sm text-muted-foreground capitalize">
                  {type.name.toLowerCase()}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {((type.value / patterns.length) * 100).toFixed(1)}% of total
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
