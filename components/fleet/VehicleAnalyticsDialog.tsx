import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent,
  Calendar,
  Wrench,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Vehicle, mockBookings, mockMaintenanceRecords } from '@/data/mockData';

interface VehicleAnalyticsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Vehicle | null;
}

export const VehicleAnalyticsDialog = ({ open, onOpenChange, vehicle }: VehicleAnalyticsDialogProps) => {
  if (!vehicle) return null;

  // Calculate revenue from bookings
  const vehicleBookings = mockBookings.filter(b => b.vehicleId === vehicle.id);
  const totalRevenue = vehicleBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  
  // Calculate maintenance costs
  const vehicleMaintenance = mockMaintenanceRecords.filter(m => m.vehicleId === vehicle.id);
  const maintenanceCosts = vehicleMaintenance.reduce((sum, m) => sum + m.cost, 0);
  
  // Calculate other costs
  const purchasePrice = vehicle.purchasePrice;
  const insuranceCost = purchasePrice * 0.05;
  const taxAmount = totalRevenue * 0.15;
  
  // Calculate totals
  const totalExpenses = maintenanceCosts + insuranceCost + taxAmount;
  const netProfit = totalRevenue - totalExpenses;
  const roi = purchasePrice > 0 ? (netProfit / purchasePrice) * 100 : 0;
  
  // Calculate utilization
  const utilizationDays = vehicleBookings.reduce((sum, b) => {
    const start = new Date(b.startDate);
    const end = new Date(b.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
    return sum + days;
  }, 0);
  
  const totalDays = 90;
  const utilizationRate = (utilizationDays / totalDays) * 100;
  const averageDailyRevenue = utilizationDays > 0 ? totalRevenue / utilizationDays : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تحليل أداء السيارة</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Vehicle Info */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold">{vehicle.brand} {vehicle.model} {vehicle.year}</h3>
                  <p className="text-muted-foreground">{vehicle.plateNumber}</p>
                </div>
                <Badge className="text-lg px-4 py-2">
                  {vehicle.category}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* KPIs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Total Revenue */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  إجمالي الإيرادات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {totalRevenue.toLocaleString()} ريال
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  من {vehicleBookings.length} حجز
                </p>
              </CardContent>
            </Card>

            {/* Net Profit */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  {netProfit >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  صافي الربح
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfit.toLocaleString()} ريال
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  بعد خصم المصاريف
                </p>
              </CardContent>
            </Card>

            {/* ROI */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Percent className="h-4 w-4" />
                  العائد على الاستثمار
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {roi.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  مقارنة بسعر الشراء
                </p>
              </CardContent>
            </Card>

            {/* Utilization Rate */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  نسبة الاستخدام
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {utilizationRate.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {utilizationDays} من {totalDays} يوم
                </p>
              </CardContent>
            </Card>

            {/* Average Daily Revenue */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <ArrowUpRight className="h-4 w-4" />
                  متوسط الإيراد اليومي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {averageDailyRevenue.toLocaleString()} ريال
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  عند الإيجار
                </p>
              </CardContent>
            </Card>

            {/* Maintenance Costs */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  تكاليف الصيانة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {maintenanceCosts.toLocaleString()} ريال
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {vehicleMaintenance.length} عملية صيانة
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Financial Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>التفاصيل المالية</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-muted-foreground">سعر الشراء</span>
                  <span className="font-bold">{purchasePrice.toLocaleString()} ريال</span>
                </div>
                
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <ArrowUpRight className="h-4 w-4 text-green-600" />
                    إجمالي الإيرادات
                  </span>
                  <span className="font-bold text-green-600">
                    +{totalRevenue.toLocaleString()} ريال
                  </span>
                </div>

                <div className="space-y-2 pr-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">• الصيانة</span>
                    <span className="text-red-600">-{maintenanceCosts.toLocaleString()} ريال</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">• التأمين</span>
                    <span className="text-red-600">-{insuranceCost.toLocaleString()} ريال</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">• الضرائب (15%)</span>
                    <span className="text-red-600">-{taxAmount.toLocaleString()} ريال</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <ArrowDownRight className="h-4 w-4 text-red-600" />
                    إجمالي المصروفات
                  </span>
                  <span className="font-bold text-red-600">
                    -{totalExpenses.toLocaleString()} ريال
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-lg font-bold">صافي الربح</span>
                  <span className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {netProfit >= 0 ? '+' : ''}{netProfit.toLocaleString()} ريال
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">مؤشرات الأداء</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">حالة السيارة</span>
                  <Badge>{vehicle.status === 'available' ? 'متاحة' : vehicle.status === 'rented' ? 'مؤجرة' : 'صيانة'}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">عدد الحجوزات</span>
                  <span className="font-medium">{vehicleBookings.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">عدد عمليات الصيانة</span>
                  <span className="font-medium">{vehicleMaintenance.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">الكفاءة</span>
                  <div className="flex items-center gap-2">
                    {utilizationRate >= 70 ? (
                      <Badge className="bg-green-500/10 text-green-700">ممتازة</Badge>
                    ) : utilizationRate >= 50 ? (
                      <Badge className="bg-blue-500/10 text-blue-700">جيدة</Badge>
                    ) : utilizationRate >= 30 ? (
                      <Badge className="bg-yellow-500/10 text-yellow-700">متوسطة</Badge>
                    ) : (
                      <Badge className="bg-red-500/10 text-red-700">ضعيفة</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">معلومات السيارة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">السعر اليومي</span>
                  <span className="font-medium">{vehicle.dailyRate} ريال</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">السعر الشهري</span>
                  <span className="font-medium">{vehicle.monthlyRate} ريال</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">العداد</span>
                  <span className="font-medium">{vehicle.mileage.toLocaleString()} كم</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">اللون</span>
                  <span className="font-medium">{vehicle.color}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recommendations */}
          {(utilizationRate < 50 || roi < 0) && (
            <Card className="border-yellow-500/50 bg-yellow-500/5">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  توصيات لتحسين الأداء
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {utilizationRate < 50 && (
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-600">•</span>
                      <span>نسبة الاستخدام منخفضة. ننصح بمراجعة استراتيجية التسعير أو التسويق</span>
                    </li>
                  )}
                  {roi < 0 && (
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-600">•</span>
                      <span>العائد على الاستثمار سالب. يُنصح بتقليل المصاريف أو زيادة الإيرادات</span>
                    </li>
                  )}
                  {maintenanceCosts > totalRevenue * 0.3 && (
                    <li className="flex items-start gap-2">
                      <span className="text-yellow-600">•</span>
                      <span>تكاليف الصيانة مرتفعة. قد تحتاج السيارة لفحص شامل</span>
                    </li>
                  )}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
