"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  Car,
} from "lucide-react";

interface AdminStats {
  totalTenants: number;
  totalUsers: number;
  totalVehicles: number;
  totalRevenue: number;
  activeBookings: number;
  monthlyGrowth: number;
  tenantsChange: number;
  usersChange: number;
  vehiclesChange: number;
}

interface TopTenant {
  name: string;
  revenue: number;
  growth: number;
}

interface Activity {
  action: string;
  office: string;
  time: string;
}

interface AdminClientProps {
  stats: AdminStats | null;
  topTenants: TopTenant[];
  activities: Activity[];
}

export default function AdminClient({
  stats,
  topTenants,
  activities,
}: AdminClientProps) {
  const user = {
    name: "Bahaa",
    role: "admin",
  };

  // Fallback to default values if stats are not available
  const systemStats = stats || {
    totalTenants: 0,
    totalUsers: 0,
    totalVehicles: 0,
    totalRevenue: 0,
    activeBookings: 0,
    monthlyGrowth: 0,
    tenantsChange: 0,
    usersChange: 0,
    vehiclesChange: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">لوحة التحكم - {user.name}</h1>
        <p className="text-muted-foreground">
          نظرة شاملة على جميع المكاتب والنظام
        </p>
      </div>

      {/* System Overview Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي المكاتب
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.totalTenants}</div>
            <p className="text-xs text-muted-foreground">
              {systemStats.tenantsChange > 0 ? "+" : ""}
              {systemStats.tenantsChange} عن الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي المستخدمين
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              {systemStats.usersChange > 0 ? "+" : ""}
              {systemStats.usersChange} عن الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إجمالي المركبات
            </CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {systemStats.totalVehicles}
            </div>
            <p className="text-xs text-muted-foreground">
              {systemStats.vehiclesChange > 0 ? "+" : ""}
              {systemStats.vehiclesChange} عن الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              الحجوزات النشطة
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {systemStats.activeBookings}
            </div>
            <p className="text-xs text-muted-foreground">عبر جميع المكاتب</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              الإيرادات الكلية
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {systemStats.totalRevenue.toLocaleString()} ريال
            </div>
            <p className="text-xs text-muted-foreground">
              {systemStats.monthlyGrowth > 0 ? "+" : ""}
              {systemStats.monthlyGrowth}% عن الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معدل النمو</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {systemStats.monthlyGrowth > 0 ? "+" : ""}
              {systemStats.monthlyGrowth}%
            </div>
            <p className="text-xs text-muted-foreground">نمو شهري</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>المكاتب الأعلى أداءً</CardTitle>
            <CardDescription>أفضل 5 مكاتب من حيث الإيرادات</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topTenants.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  لا توجد بيانات متاحة
                </p>
              ) : (
                topTenants.map((tenant, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium">{tenant.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {tenant.revenue.toLocaleString()} ريال
                      </p>
                    </div>
                    <div
                      className={`text-sm ${
                        tenant.growth > 0
                          ? "text-green-600"
                          : tenant.growth < 0
                          ? "text-red-600"
                          : "text-muted-foreground"
                      }`}
                    >
                      {tenant.growth > 0 ? "+" : ""}
                      {tenant.growth}%
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>آخر الأنشطة</CardTitle>
            <CardDescription>أحدث العمليات في النظام</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  لا توجد أنشطة حديثة
                </p>
              ) : (
                activities.map((activity, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.office}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {activity.time}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
