// components/TrendAnalysis.tsx
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Target,
} from "lucide-react";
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
  LineChart,
  Line,
  Legend,
} from "recharts";

interface TrendAnalysisProps {
  trends: any[];
}

const COLORS = ["#10b981", "#ef4444", "#3b82f6"];

// Define proper types for Recharts with index signatures
interface PieChartData {
  name: string;
  value: number;
  color: string;
  [key: string]: any;
}

interface ConfidenceRange {
  range: string;
  count: number;
  [key: string]: any;
}

interface MetricData {
  metric: string;
  improving: number;
  declining: number;
  stable: number;
  improvementRate: number;
  [key: string]: any;
}

// Custom label renderer for Pie chart - use any to avoid type conflicts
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

export function TrendAnalysis({ trends }: TrendAnalysisProps) {
  const getAnalysisData = () => {
    // Trend distribution
    const trendDistribution: PieChartData[] = [
      {
        name: "Improving",
        value: trends.filter((t) => t.trend === "IMPROVING").length,
        color: "#10b981",
      },
      {
        name: "Declining",
        value: trends.filter((t) => t.trend === "DECLINING").length,
        color: "#ef4444",
      },
      {
        name: "Stable",
        value: trends.filter((t) => t.trend === "STABLE").length,
        color: "#3b82f6",
      },
    ];

    // Metric performance
    const metricPerformance = trends.reduce((acc, trend) => {
      const metric = trend.metric;
      if (!acc[metric]) {
        acc[metric] = { improving: 0, declining: 0, stable: 0, total: 0 };
      }
      acc[metric][trend.trend.toLowerCase() as keyof (typeof acc)[string]]++;
      acc[metric].total++;
      return acc;
    }, {} as Record<string, { improving: number; declining: number; stable: number; total: number }>);

    // Fix the Object.entries type issue with explicit casting
    const metricData: MetricData[] = Object.entries(metricPerformance).map(
      ([metric, data]) => ({
        metric,
        improving: (
          data as {
            improving: number;
            declining: number;
            stable: number;
            total: number;
          }
        ).improving,
        declining: (
          data as {
            improving: number;
            declining: number;
            stable: number;
            total: number;
          }
        ).declining,
        stable: (
          data as {
            improving: number;
            declining: number;
            stable: number;
            total: number;
          }
        ).stable,
        improvementRate:
          ((
            data as {
              improving: number;
              declining: number;
              stable: number;
              total: number;
            }
          ).improving /
            (
              data as {
                improving: number;
                declining: number;
                stable: number;
                total: number;
              }
            ).total) *
          100,
      })
    );

    // Confidence analysis
    const confidenceRanges: ConfidenceRange[] = [
      {
        range: "High (80-100%)",
        count: trends.filter((t) => t.confidence >= 80).length,
      },
      {
        range: "Medium (60-79%)",
        count: trends.filter((t) => t.confidence >= 60 && t.confidence < 80)
          .length,
      },
      {
        range: "Low (0-59%)",
        count: trends.filter((t) => t.confidence < 60).length,
      },
    ];

    // Recent trends timeline
    const recentTrends = trends
      .slice()
      .sort(
        (a, b) =>
          new Date(b.calculatedAt).getTime() -
          new Date(a.calculatedAt).getTime()
      )
      .slice(0, 10)
      .reverse();

    return {
      trendDistribution,
      metricData,
      confidenceRanges,
      recentTrends,
    };
  };

  const analysis = getAnalysisData();

  // Cast the data to the proper types for Recharts
  const trendDistributionData = analysis.trendDistribution as any[];
  const confidenceRangesData = analysis.confidenceRanges as any[];
  const metricData = analysis.metricData as any[];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trends</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trends.length}</div>
            <p className="text-xs text-muted-foreground">All analyzed trends</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Improvement Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(
                (analysis.trendDistribution[0].value / trends.length) * 100 || 0
              ).toFixed(1)}
              %
            </div>
            <p className="text-xs text-muted-foreground">Positive trends</p>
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
                trends.reduce((sum, t) => sum + t.confidence, 0) /
                  trends.length || 0
              ).toFixed(1)}
              %
            </div>
            <p className="text-xs text-muted-foreground">Analysis confidence</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Unique Metrics
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(trends.map((t) => t.metric)).size}
            </div>
            <p className="text-xs text-muted-foreground">Tracked metrics</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Trend Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Trend Distribution</CardTitle>
            <CardDescription>
              Breakdown of improving, declining, and stable trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={trendDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {trendDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value} trends`, "Count"]}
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
              Distribution of analysis confidence scores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={confidenceRangesData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" name="Trends" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Metric Performance */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Metric Performance</CardTitle>
            <CardDescription>Improvement rates by metric type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={metricData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis type="number" />
                <YAxis
                  dataKey="metric"
                  type="category"
                  width={120}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `${value.toFixed(1)}%`,
                    "Improvement Rate",
                  ]}
                />
                <Bar
                  dataKey="improvementRate"
                  fill="#10b981"
                  name="Improvement Rate (%)"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Trends Analysis</CardTitle>
          <CardDescription>
            Latest trend calculations and their impact
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysis.recentTrends.map((trend) => (
              <div
                key={trend.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  {trend.trend === "IMPROVING" && (
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  )}
                  {trend.trend === "DECLINING" && (
                    <TrendingDown className="w-6 h-6 text-red-600" />
                  )}
                  {trend.trend === "STABLE" && (
                    <Minus className="w-6 h-6 text-blue-600" />
                  )}
                  <div>
                    <h4 className="font-semibold capitalize">
                      {trend.metric.toLowerCase().replace(/_/g, " ")}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {trend.patient?.firstName} {trend.patient?.lastName} •{" "}
                      {new Date(trend.calculatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-lg font-semibold ${
                      trend.changePercentage > 0
                        ? "text-green-600"
                        : trend.changePercentage < 0
                        ? "text-red-600"
                        : "text-blue-600"
                    }`}
                  >
                    {trend.changePercentage > 0 ? "+" : ""}
                    {trend.changePercentage}%
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      trend.confidence >= 80
                        ? "text-green-600 border-green-200"
                        : trend.confidence >= 60
                        ? "text-yellow-600 border-yellow-200"
                        : "text-red-600 border-red-200"
                    }
                  >
                    {trend.confidence}% confidence
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
