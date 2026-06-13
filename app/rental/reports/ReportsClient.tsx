"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  Car,
  Users,
  DollarSign,
  Activity,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface ReportsClientProps {
  dashboardReport: {
    fleetStats: any[];
    bookingStats: {
      totalRevenue: number;
      count: number;
      avgAmount: number;
    };
    revenueByMonth: any[];
    expensesByCategory: any[];
    topVehicles: any[];
    customerStats: {
      total: number;
      totalSpent: number;
      avgSpent: number;
    };
  };
}

export function ReportsClient({ dashboardReport }: ReportsClientProps) {
  const [reportType, setReportType] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState("2024-03");

  const handleExportReport = (format: "pdf" | "excel") => {
    toast.success(
      `جاري تصدير التقرير بصيغة ${format === "pdf" ? "PDF" : "Excel"}...`
    );
  };

  const reportSections = [
    {
      title: "تقرير الأداء الشامل",
      description: "نظرة عامة على جميع جوانب العمل",
      icon: Activity,
      color: "text-primary",
    },
    {
      title: "تقرير الإيرادات",
      description: "تحليل تفصيلي للإيرادات والأرباح",
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "تقرير الأسطول",
      description: "استخدام المركبات والصيانة",
      icon: Car,
      color: "text-blue-600",
    },
    {
      title: "تقرير العملاء",
      description: "تحليل سلوك العملاء والولاء",
      icon: Users,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">التقارير والتحليلات</h1>
          <p className="text-muted-foreground">تقارير تفصيلية عن الأداء</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExportReport("excel")}>
            <Download className="ml-2 h-4 w-4" />
            تصدير Excel
          </Button>
          <Button variant="outline" onClick={() => handleExportReport("pdf")}>
            <Download className="ml-2 h-4 w-4" />
            تصدير PDF
          </Button>
        </div>
      </div>

      {/* Report Type Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="نوع التقرير" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">شهري</SelectItem>
                <SelectItem value="quarterly">ربع سنوي</SelectItem>
                <SelectItem value="yearly">سنوي</SelectItem>
                <SelectItem value="custom">مخصص</SelectItem>
              </SelectContent>
            </Select>
            {reportType === "monthly" && (
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSelectedMonth(e.target.value)
                }
                className="w-[200px]"
              />
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Report Sections */}
      <div className="grid gap-6 md:grid-cols-2">
        {reportSections.map((section, index) => (
          <Card
            key={index}
            className="cursor-pointer hover:shadow-lg transition"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <section.icon className={`h-6 w-6 ${section.color}`} />
                  <div>
                    <CardTitle>{section.title}</CardTitle>
                    <CardDescription>{section.description}</CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <FileText className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    إجمالي الإيرادات
                  </span>
                  <span className="font-bold">
                    {dashboardReport.bookingStats.totalRevenue.toLocaleString()}{" "}
                    ريال
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    عدد الحجوزات
                  </span>
                  <span className="font-bold">
                    {dashboardReport.bookingStats.count}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    متوسط قيمة الحجز
                  </span>
                  <span className="font-bold">
                    {Math.round(
                      dashboardReport.bookingStats.avgAmount
                    ).toLocaleString()}{" "}
                    ريال
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top Vehicles */}
      <Card>
        <CardHeader>
          <CardTitle>أفضل السيارات أداءً</CardTitle>
          <CardDescription>السيارات الأكثر ربحية</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dashboardReport.topVehicles.slice(0, 5).map((vehicle, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{index + 1}</Badge>
                  <div>
                    <p className="font-medium">{vehicle.vehicleName}</p>
                    <p className="text-sm text-muted-foreground">
                      {vehicle.bookings} حجز
                    </p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="font-bold text-green-600">
                    {vehicle.revenue.toLocaleString()} ريال
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
