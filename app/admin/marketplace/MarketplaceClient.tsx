"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  TrendingUp,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface MarketplaceClientProps {
  marketplaceStats: {
    totalRequests: number;
    activeOffers: number;
    completedDeals: number;
    totalValue: number;
    monthlyGrowth?: number;
    requestsChange?: number;
  };
  recentRequests: any[];
  topOffices: any[];
}

export function MarketplaceClient({
  marketplaceStats,
  recentRequests,
  topOffices,
}: MarketplaceClientProps) {
  const statusColors = {
    accepted: "bg-green-500/10 text-green-700",
    pending: "bg-yellow-500/10 text-yellow-700",
    rejected: "bg-red-500/10 text-red-700",
    negotiating: "bg-blue-500/10 text-blue-700",
    completed: "bg-green-500/10 text-green-700",
  };

  const statusLabels = {
    accepted: "مقبول",
    pending: "قيد الانتظار",
    rejected: "مرفوض",
    negotiating: "قيد التفاوض",
    completed: "مكتمل",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">السوق المشترك</h1>
        <p className="text-muted-foreground">
          إدارة ومراقبة السوق المشترك بين المكاتب
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي الطلبات
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {marketplaceStats.totalRequests}
            </div>
            <p className="text-xs text-muted-foreground">
              {marketplaceStats.requestsChange !== undefined &&
                marketplaceStats.requestsChange > 0 &&
                "+"}
              {marketplaceStats.requestsChange || 0} هذا الشهر
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">العروض النشطة</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {marketplaceStats.activeOffers}
            </div>
            <p className="text-xs text-muted-foreground">قيد التفاوض</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              الصفقات المكتملة
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {marketplaceStats.completedDeals}
            </div>
            <p className="text-xs text-muted-foreground">هذا الشهر</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي القيمة</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {marketplaceStats.totalValue.toLocaleString()} ريال
            </div>
            <p className="text-xs text-muted-foreground">من الصفقات</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Requests */}
        <Card>
          <CardHeader>
            <CardTitle>الطلبات الأخيرة</CardTitle>
            <CardDescription>آخر طلبات السوق المشترك</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الطلب</TableHead>
                  <TableHead>من</TableHead>
                  <TableHead>إلى</TableHead>
                  <TableHead>القيمة</TableHead>
                  <TableHead>الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <p className="text-sm text-muted-foreground">
                        لا توجد طلبات حديثة
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  recentRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-mono text-xs">
                        {request.id}
                      </TableCell>
                      <TableCell>{request.fromOffice}</TableCell>
                      <TableCell>{request.toOffice}</TableCell>
                      <TableCell>
                        {request.value.toLocaleString()} ريال
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            statusColors[
                              request.status as keyof typeof statusColors
                            ] || "bg-gray-500/10 text-gray-700"
                          }
                        >
                          {statusLabels[
                            request.status as keyof typeof statusLabels
                          ] || request.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top Offices */}
        <Card>
          <CardHeader>
            <CardTitle>أفضل المكاتب</CardTitle>
            <CardDescription>المكاتب الأكثر نشاطاً في السوق</CardDescription>
          </CardHeader>
          <CardContent>
            {topOffices.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                لا توجد بيانات متاحة
              </p>
            ) : (
              <div className="space-y-4">
                {topOffices.map((office, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{office.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {office.requests} طلب • {office.deals} صفقة
                      </p>
                    </div>
                    <Badge variant="outline">{office.success}% نجاح</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
