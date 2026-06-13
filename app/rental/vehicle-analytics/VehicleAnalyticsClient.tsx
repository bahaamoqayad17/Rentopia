"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  Calendar,
  Wrench,
  Search,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface VehiclePerformance {
  vehicleId: string;
  vehicleName: string;
  plateNumber: string;
  purchasePrice: number;
  totalRevenue: number;
  maintenanceCosts: number;
  insuranceCost: number;
  taxAmount: number;
  totalExpenses: number;
  netProfit: number;
  roi: number;
  utilizationDays: number;
  totalDays: number;
  utilizationRate: number;
  averageDailyRevenue: number;
  bookingsCount: number;
}

interface VehicleAnalyticsClientProps {
  vehiclesPerformance: VehiclePerformance[];
}

export function VehicleAnalyticsClient({
  vehiclesPerformance,
}: VehicleAnalyticsClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<
    "revenue" | "profit" | "roi" | "utilization" | "name"
  >("profit");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Calculate totals
  const totals = useMemo(() => {
    return vehiclesPerformance.reduce(
      (acc, vehicle) => ({
        totalRevenue: acc.totalRevenue + vehicle.totalRevenue,
        totalExpenses: acc.totalExpenses + vehicle.totalExpenses,
        totalProfit: acc.totalProfit + vehicle.netProfit,
        totalMaintenance: acc.totalMaintenance + vehicle.maintenanceCosts,
        totalBookings: acc.totalBookings + vehicle.bookingsCount,
        totalVehicles: acc.totalVehicles + 1,
      }),
      {
        totalRevenue: 0,
        totalExpenses: 0,
        totalProfit: 0,
        totalMaintenance: 0,
        totalBookings: 0,
        totalVehicles: 0,
      }
    );
  }, [vehiclesPerformance]);

  // Filter and sort vehicles
  const filteredAndSorted = useMemo(() => {
    let filtered = vehiclesPerformance.filter((vehicle) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        vehicle.vehicleName.toLowerCase().includes(searchLower) ||
        vehicle.plateNumber.toLowerCase().includes(searchLower)
      );
    });

    filtered.sort((a, b) => {
      let aValue: number | string;
      let bValue: number | string;

      switch (sortBy) {
        case "revenue":
          aValue = a.totalRevenue;
          bValue = b.totalRevenue;
          break;
        case "profit":
          aValue = a.netProfit;
          bValue = b.netProfit;
          break;
        case "roi":
          aValue = a.roi;
          bValue = b.roi;
          break;
        case "utilization":
          aValue = a.utilizationRate;
          bValue = b.utilizationRate;
          break;
        case "name":
          aValue = a.vehicleName;
          bValue = b.vehicleName;
          break;
        default:
          aValue = a.netProfit;
          bValue = b.netProfit;
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortOrder === "asc"
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });

    return filtered;
  }, [vehiclesPerformance, searchTerm, sortBy, sortOrder]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">تحليل أداء السيارات</h1>
          <p className="text-muted-foreground">
            تحليل شامل لجميع السيارات في المكتب
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => toast.success("جاري التصدير...")}
        >
          <Download className="ml-2 h-4 w-4" />
          تصدير التقرير
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي الإيرادات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {totals.totalRevenue.toLocaleString()} ريال
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              <span>من {totals.totalVehicles} سيارة</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              صافي الربح
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totals.totalProfit.toLocaleString()} ريال
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <Percent className="h-3 w-3" />
              <span>
                متوسط:{" "}
                {totals.totalVehicles > 0
                  ? Math.round(totals.totalProfit / totals.totalVehicles)
                  : 0}{" "}
                ريال
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي المصروفات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {totals.totalExpenses.toLocaleString()} ريال
            </div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <Wrench className="h-3 w-3" />
              <span>
                صيانة: {totals.totalMaintenance.toLocaleString()} ريال
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              عدد الحجوزات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalBookings}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>من {totals.totalVehicles} سيارة</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="بحث عن سيارة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={sortBy}
                onValueChange={(value: any) => setSortBy(value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="ترتيب حسب" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="profit">صافي الربح</SelectItem>
                  <SelectItem value="revenue">الإيرادات</SelectItem>
                  <SelectItem value="roi">عائد الاستثمار</SelectItem>
                  <SelectItem value="utilization">معدل الإشغال</SelectItem>
                  <SelectItem value="name">اسم السيارة</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() =>
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                }
              >
                {sortOrder === "asc" ? "تصاعدي" : "تنازلي"}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Vehicles Analytics */}
      {filteredAndSorted.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            لا توجد سيارات
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {filteredAndSorted.map((vehicle) => (
            <div key={vehicle.vehicleId} className="space-y-4">
              {/* Vehicle Header */}
              <div>
                <h2 className="text-2xl font-bold">{vehicle.vehicleName}</h2>
                <p className="text-muted-foreground">{vehicle.plateNumber}</p>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      إجمالي الإيرادات
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {vehicle.totalRevenue.toLocaleString()} ريال
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <TrendingUp className="h-3 w-3" />
                      <span>
                        متوسط يومي:{" "}
                        {vehicle.averageDailyRevenue.toLocaleString()} ريال
                      </span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      صافي الربح
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {vehicle.netProfit.toLocaleString()} ريال
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Percent className="h-3 w-3" />
                      <span>ROI: {vehicle.roi.toFixed(1)}%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      معدل الإشغال
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {vehicle.utilizationRate.toFixed(1)}%
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {vehicle.utilizationDays} من {vehicle.totalDays} يوم
                      </span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      عدد الحجوزات
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {vehicle.bookingsCount}
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Wrench className="h-3 w-3" />
                      <span>
                        تكلفة الصيانة:{" "}
                        {vehicle.maintenanceCosts.toLocaleString()} ريال
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Financial Breakdown */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>التحليل المالي</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        الإيرادات
                      </span>
                      <div className="flex items-center gap-1 text-green-600">
                        <TrendingUp className="h-4 w-4" />
                        <span className="font-bold">
                          {vehicle.totalRevenue.toLocaleString()} ريال
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        المصروفات
                      </span>
                      <div className="flex items-center gap-1 text-red-600">
                        <TrendingDown className="h-4 w-4" />
                        <span className="font-bold">
                          {vehicle.totalExpenses.toLocaleString()} ريال
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm font-medium">صافي الربح</span>
                      <span className="font-bold text-lg">
                        {vehicle.netProfit.toLocaleString()} ريال
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        عائد الاستثمار
                      </span>
                      <Badge
                        className={
                          vehicle.roi > 0
                            ? "bg-green-500/10 text-green-700 dark:text-green-400"
                            : "bg-red-500/10 text-red-700 dark:text-red-400"
                        }
                      >
                        {vehicle.roi > 0 ? (
                          <ArrowUpRight className="h-3 w-3 ml-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 ml-1" />
                        )}
                        {vehicle.roi.toFixed(1)}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>تفاصيل المصروفات</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        تكلفة الصيانة
                      </span>
                      <span className="font-bold">
                        {vehicle.maintenanceCosts.toLocaleString()} ريال
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        التأمين
                      </span>
                      <span className="font-bold">
                        {vehicle.insuranceCost.toLocaleString()} ريال
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        الضرائب
                      </span>
                      <span className="font-bold">
                        {vehicle.taxAmount.toLocaleString()} ريال
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-sm font-medium">
                        إجمالي المصروفات
                      </span>
                      <span className="font-bold text-lg">
                        {vehicle.totalExpenses.toLocaleString()} ريال
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
