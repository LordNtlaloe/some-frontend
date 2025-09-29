// components/HealthTrendsList.tsx
import { useState } from "react";
import {
  Search,
  Filter,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
  User,
  Calendar,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface HealthTrendsListProps {
  trends: any[];
  loading: boolean;
  onDelete: (id: string) => void;
}

export function HealthTrendsList({
  trends,
  loading,
  onDelete,
}: HealthTrendsListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTrend, setFilterTrend] = useState<string>("all");
  const [filterMetric, setFilterMetric] = useState<string>("all");

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "IMPROVING":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "DECLINING":
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case "STABLE":
        return <Minus className="w-4 h-4 text-blue-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "IMPROVING":
        return "text-green-600 bg-green-50 border-green-200";
      case "DECLINING":
        return "text-red-600 bg-red-50 border-red-200";
      case "STABLE":
        return "text-blue-600 bg-blue-50 border-blue-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const filteredTrends = trends.filter((trend) => {
    const matchesSearch =
      trend.metric.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trend.patient?.firstName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      trend.patient?.lastName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTrend = filterTrend === "all" || trend.trend === filterTrend;
    const matchesMetric =
      filterMetric === "all" || trend.metric === filterMetric;

    return matchesSearch && matchesTrend && matchesMetric;
  });

  const uniqueMetrics = Array.from(
    new Set(trends.map((trend) => trend.metric))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading health trends...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder="Search by metric or patient name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="text-muted-foreground w-4 h-4" />
          <Select value={filterTrend} onValueChange={setFilterTrend}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Trend" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Trends</SelectItem>
              <SelectItem value="IMPROVING">Improving</SelectItem>
              <SelectItem value="DECLINING">Declining</SelectItem>
              <SelectItem value="STABLE">Stable</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterMetric} onValueChange={setFilterMetric}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Metric" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Metrics</SelectItem>
              {uniqueMetrics.map((metric) => (
                <SelectItem key={metric} value={metric}>
                  {metric.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Trends Grid */}
      {filteredTrends.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No trends found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || filterTrend !== "all" || filterMetric !== "all"
                ? "Try changing your search or filter criteria"
                : "No health trends have been calculated yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredTrends.map((trend) => (
            <Card key={trend.id} className={getTrendColor(trend.trend)}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <div>
                        <h3 className="text-lg font-semibold capitalize">
                          {trend.metric.toLowerCase().replace(/_/g, " ")}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant="outline"
                            className={getTrendColor(trend.trend)}
                          >
                            <div className="flex items-center space-x-1">
                              {getTrendIcon(trend.trend)}
                              <span>{trend.trend.toLowerCase()}</span>
                            </div>
                          </Badge>
                          <Badge variant="secondary">{trend.period}</Badge>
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
                    </div>

                    {/* Trend Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">
                          Current Value:
                        </span>
                        <p className="font-medium text-lg">
                          {trend.currentValue}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Previous Value:
                        </span>
                        <p className="font-medium">{trend.previousValue}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Change:</span>
                        <p
                          className={`font-medium ${
                            trend.changePercentage > 0
                              ? "text-green-600"
                              : trend.changePercentage < 0
                              ? "text-red-600"
                              : "text-blue-600"
                          }`}
                        >
                          {trend.changePercentage > 0 ? "+" : ""}
                          {trend.changePercentage}%
                        </p>
                      </div>
                    </div>

                    {/* Summary */}
                    <div>
                      <span className="text-muted-foreground text-sm">
                        Summary:
                      </span>
                      <p className="font-medium">{trend.summary}</p>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>
                          {trend.patient?.firstName} {trend.patient?.lastName}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Calculated:{" "}
                          {new Date(trend.calculatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      onClick={() => onDelete(trend.id)}
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-800"
                      title="Delete trend"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
