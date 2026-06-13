"use client";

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
  Car,
  Calendar as CalendarIcon,
  Users,
  DollarSign,
  Activity,
  AlertCircle,
  CheckCircle2,
  Wrench,
  AlertTriangle,
  Bell,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
// Note: Removed Calendar import from @/components/ui/calendar - using custom calendar instead
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { getDayEvents } from "@/actions/booking-actions";

interface DashboardStats {
  fleet: {
    total: number;
    available: number;
    rented: number;
    maintenance: number;
    utilizationRate: number;
  };
  bookings: {
    active: number;
    pending: number;
    completed: number;
  };
  customers: {
    total: number;
    active: number;
  };
  financial: {
    monthlyRevenue: number;
    monthlyExpenses: number;
    netProfit: number;
  };
  operational: {
    overdueMaintenance: number;
    upcomingMaintenance: number;
    pendingViolations: number;
    overdueInvoices: number;
  };
}

interface MaintenanceVehicles {
  overdue: any[];
  upcoming: any[];
}

interface DayEvent {
  id: string;
  type: "checkout" | "checkin" | "maintenance";
  time: string;
  title: string;
  description: string;
  link?: string;
}

interface DashboardClientProps {
  stats: DashboardStats;
  maintenanceVehicles: MaintenanceVehicles;
  initialEvents?: DayEvent[];
}

// Arabic month names
const arabicMonths = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
];

// Arabic day names (starting from Sunday)
const arabicDays = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

export function DashboardClient({
  stats,
  maintenanceVehicles,
  initialEvents = [],
}: DashboardClientProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [dayEvents, setDayEvents] = useState<DayEvent[]>(initialEvents);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const router = useRouter();

  const {
    fleet,
    bookings,
    customers,
    financial,
    operational,
  } = stats;

  const utilizationRate = fleet.utilizationRate;
  const overdueMaintenance = maintenanceVehicles.overdue;
  const upcomingMaintenance = maintenanceVehicles.upcoming;

  // Fetch events for selected date
  const fetchDayEvents = useCallback(async (date: Date) => {
    setIsLoadingEvents(true);
    try {
      const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const result = await getDayEvents(dateString);
      if (result.success && result.data) {
        setDayEvents(result.data);
      } else {
        setDayEvents([]);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      setDayEvents([]);
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  // Handle date selection
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    fetchDayEvents(date);
  };

  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Go to today
  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
    fetchDayEvents(today);
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    const daysInMonth = lastDayOfMonth.getDate();
    const startingDay = firstDayOfMonth.getDay(); // 0 = Sunday
    
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  // Check if a date is today
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  // Check if a date is selected
  const isSelected = (date: Date) => {
    return date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

  // Format selected date for display
  const formatSelectedDate = (date: Date) => {
    const dayName = arabicDays[date.getDay()];
    const day = date.getDate();
    const month = arabicMonths[date.getMonth()];
    const year = date.getFullYear();
    return `${dayName}، ${day} ${month} ${year}`;
  };

  const kpiStats = [
    {
      title: "إجمالي السيارات",
      value: fleet.total,
      icon: Car,
      color: "text-primary",
      trend: "+2",
      description: `${fleet.available} متاحة، ${fleet.rented} مؤجرة`,
    },
    {
      title: "الحجوزات النشطة",
      value: bookings.active,
      icon: CalendarIcon,
      color: "text-green-600",
      trend: "+5",
      description: `${bookings.pending} قيد الانتظار`,
    },
    {
      title: "العملاء",
      value: customers.total,
      icon: Users,
      color: "text-blue-600",
      trend: "+12",
      description: "إجمالي العملاء",
    },
    {
      title: "الإيرادات الشهرية",
      value: `${financial.monthlyRevenue.toLocaleString()} ريال`,
      icon: DollarSign,
      color: "text-orange-600",
      trend: "+15%",
      description: `صافي: ${financial.netProfit.toLocaleString()} ريال`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">لوحة التحكم</h1>
        <p className="text-muted-foreground">مرحباً بك</p>
      </div>

      {/* Critical Alerts */}
      {(overdueMaintenance.length > 0 || upcomingMaintenance.length > 0) && (
        <div className="space-y-2">
          {overdueMaintenance.length > 0 && (
            <Card className="border-red-200 bg-red-50 dark:bg-red-900/10">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <div>
                    <h3 className="font-semibold text-red-900 dark:text-red-100">
                      تنبيه: {overdueMaintenance.length} سيارة متأخرة عن موعد
                      الصيانة
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-200">
                      يرجى جدولة الصيانة فوراً
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mr-auto"
                    onClick={() => router.push("/rental/maintenance")}
                  >
                    عرض التفاصيل
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
          {upcomingMaintenance.length > 0 && (
            <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-yellow-600" />
                  <div>
                    <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">
                      {upcomingMaintenance.length} سيارة تحتاج صيانة خلال 7 أيام
                    </h3>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mr-auto"
                    onClick={() => router.push("/rental/maintenance")}
                  >
                    جدولة الصيانة
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpiStats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  {stat.trend}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar & Events */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">التقويم والمهام</CardTitle>
            <CardDescription className="text-xs">
              تتبع جميع الأحداث والمواعيد المهمة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              {/* Compact Arabic Calendar */}
              <div className="border rounded-lg p-3 w-[260px] flex-shrink-0">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-2">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={goToNextMonth}>
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                  <div className="text-center">
                    <h3 className="text-sm font-semibold">
                      {arabicMonths[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                    </h3>
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={goToPreviousMonth}>
                    <ChevronLeft className="h-3 w-3" />
                  </Button>
                </div>

                {/* Day Names */}
                <div className="grid grid-cols-7 gap-0.5 mb-1">
                  {arabicDays.map((day, index) => (
                    <div
                      key={index}
                      className="text-center text-[10px] font-medium text-muted-foreground py-0.5"
                    >
                      {day.slice(0, 1)}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-0.5">
                  {generateCalendarDays().map((date, index) => (
                    <div key={index} className="aspect-square">
                      {date ? (
                        <button
                          onClick={() => handleDateSelect(date)}
                          className={`w-full h-full flex items-center justify-center rounded text-xs font-medium transition-all
                            ${isSelected(date) 
                              ? "bg-primary text-primary-foreground shadow-sm" 
                              : isToday(date)
                              ? "bg-orange-500 text-white shadow-sm"
                              : "hover:bg-muted"
                            }
                          `}
                        >
                          {date.getDate()}
                        </button>
                      ) : (
                        <div className="w-full h-full" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Today Button */}
                <div className="mt-2 text-center">
                  <Button variant="outline" size="sm" className="h-7 text-xs px-3" onClick={goToToday}>
                    اليوم
                  </Button>
                </div>
              </div>

              {/* Events List */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">
                    أحداث {isToday(selectedDate) ? "اليوم" : formatSelectedDate(selectedDate)}
                  </h4>
                </div>

                {/* Loading State */}
                {isLoadingEvents ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-3"></div>
                    <p className="text-sm text-muted-foreground">جاري تحميل الأحداث...</p>
                  </div>
                ) : dayEvents.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <CalendarIcon className="h-10 w-10 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">لا توجد أحداث في هذا اليوم</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[280px] overflow-y-auto">
                    {dayEvents.map((event, idx) => (
                      <div
                        key={event.id || idx}
                        className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors"
                        onClick={() => event.link && router.push(event.link)}
                      >
                        {event.type === "checkout" && (
                          <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                        )}
                        {event.type === "checkin" && (
                          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0" />
                        )}
                        {event.type === "maintenance" && (
                          <Wrench className="h-5 w-5 text-orange-600 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{event.title}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {event.description}
                          </p>
                        </div>
                        <div className="flex-shrink-0 text-sm font-mono text-muted-foreground">
                          {event.time}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Legend */}
                <div className="pt-3 border-t mt-4">
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span>تسليم</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      <span>استلام</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wrench className="h-4 w-4 text-orange-600" />
                      <span>صيانة</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>مؤشرات الأداء</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">معدل الإشغال</span>
                <span className="text-2xl font-bold">{utilizationRate}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${utilizationRate}%` }}
                />
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-green-600" />
                  <span className="text-sm">متاحة</span>
                </div>
                <span className="font-bold">{fleet.available}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">مؤجرة</span>
                </div>
                <span className="font-bold">{fleet.rented}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-orange-600" />
                  <span className="text-sm">صيانة</span>
                </div>
                <span className="font-bold">{fleet.maintenance}</span>
              </div>
            </div>

            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">الإيرادات</span>
                <div className="flex items-center gap-1 text-green-600">
                  <TrendingUp className="h-3 w-3" />
                  <span className="font-bold">
                    {financial.monthlyRevenue.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">المصروفات</span>
                <div className="flex items-center gap-1 text-red-600">
                  <TrendingDown className="h-3 w-3" />
                  <span className="font-bold">
                    {financial.monthlyExpenses.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-sm font-medium">صافي الربح</span>
                <span className="font-bold text-lg text-green-600">
                  {financial.netProfit.toLocaleString()} ريال
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>الإجراءات السريعة</CardTitle>
          <CardDescription>الوصول السريع للعمليات اليومية</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              className="h-20 text-lg"
              onClick={() => router.push("/rental/fleet")}
            >
              <Car className="ml-2 h-6 w-6" />
              إدارة الأسطول
            </Button>
            <Button
              className="h-20 text-lg"
              variant="secondary"
              onClick={() => router.push("/rental/bookings")}
            >
              <CalendarIcon className="ml-2 h-6 w-6" />
              الحجوزات الجديدة
            </Button>
            <Button
              className="h-20 text-lg"
              variant="outline"
              onClick={() => router.push("/rental/customers")}
            >
              <Users className="ml-2 h-6 w-6" />
              إضافة عميل
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>النشاط الأخير</CardTitle>
            <CardDescription>آخر التحديثات والعمليات</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  action: "تم إنشاء حجز جديد",
                  details: "سيارة كامري 2023 - أحمد محمد",
                  time: "منذ 5 دقائق",
                  icon: CalendarIcon,
                },
                {
                  action: "تم استلام سيارة",
                  details: "سيارة هيونداي - عقد #1234",
                  time: "منذ ساعة",
                  icon: Car,
                },
                {
                  action: "إضافة عميل جديد",
                  details: "خالد العتيبي",
                  time: "منذ ساعتين",
                  icon: Users,
                },
              ].map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <activity.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">
                      {activity.details}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Overview */}
        <Card>
          <CardHeader>
            <CardTitle>نظرة عامة على الأداء</CardTitle>
            <CardDescription>إحصائيات هذا الشهر</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">معدل الإشغال</span>
                </div>
                <span className="font-semibold">{utilizationRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">الحجوزات المكتملة</span>
                </div>
                <span className="font-semibold">{bookings.completed}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">متوسط قيمة الحجز</span>
                </div>
                <span className="font-semibold">
                  {bookings.completed > 0
                    ? Math.round(
                        financial.monthlyRevenue / bookings.completed
                      ).toLocaleString()
                    : 0}{" "}
                  ريال
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">عملاء نشطون</span>
                </div>
                <span className="font-semibold">{customers.active}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

