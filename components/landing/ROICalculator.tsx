"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Calculator,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  DollarSign,
} from "lucide-react";
import { useRouter } from "next/navigation";

const ROICalculator = () => {
  const router = useRouter();
  const [vehicles, setVehicles] = useState(20);
  const [bookingsPerMonth, setBookingsPerMonth] = useState(100);
  const [avgBookingValue, setAvgBookingValue] = useState(500);

  // حسابات التكاليف والفوائد
  const calculations = {
    // تكاليف النظام التقليدي
    timeWastedPerBooking: 15, // دقيقة
    errorRate: 0.05, // 5% نسبة الأخطاء
    doubleBookingLoss: 800, // متوسط الخسارة من حجز مزدوج واحد
    missedViolationFine: 300, // متوسط مخالفة ضائعة
    employeeCostPerHour: 50, // تكلفة الموظف بالساعة

    // فوائد Rentopia
    timeSavedPerBooking: 12, // دقيقة موفرة
    errorRateReduction: 0.95, // تقليل الأخطاء 95%
    revenueIncrease: 0.35, // زيادة الإيرادات 35%

    // رسوم Rentopia
    monthlyFee: vehicles <= 20 ? 499 : vehicles <= 100 ? 999 : 1999,
  };

  // حسابات التكاليف
  const traditionalCosts = {
    // وقت مهدر
    timeWasted: (bookingsPerMonth * calculations.timeWastedPerBooking) / 60, // ساعات
    timeWastedCost:
      ((bookingsPerMonth * calculations.timeWastedPerBooking) / 60) *
      calculations.employeeCostPerHour,

    // أخطاء وخسائر
    doubleBookings: Math.floor(bookingsPerMonth * calculations.errorRate * 0.3), // 30% من الأخطاء حجوزات مزدوجة
    doubleBookingCost:
      Math.floor(bookingsPerMonth * calculations.errorRate * 0.3) *
      calculations.doubleBookingLoss,

    // مخالفات ضائعة
    missedViolations: Math.floor(vehicles * 0.2), // 20% من السيارات لديها مخالفة شهرياً
    missedViolationsCost:
      Math.floor(vehicles * 0.2 * 0.4) * calculations.missedViolationFine, // 40% منها تضيع

    // فرص ضائعة (عملاء مفقودين بسبب بطء الخدمة)
    lostRevenue: bookingsPerMonth * 0.1 * avgBookingValue, // 10% من الحجوزات تضيع
  };

  const totalTraditionalCost =
    traditionalCosts.timeWastedCost +
    traditionalCosts.doubleBookingCost +
    traditionalCosts.missedViolationsCost +
    traditionalCosts.lostRevenue;

  // فوائد Rentopia
  const rentopiaGains = {
    timeSaved: (bookingsPerMonth * calculations.timeSavedPerBooking) / 60,
    timeSavedValue:
      ((bookingsPerMonth * calculations.timeSavedPerBooking) / 60) *
      calculations.employeeCostPerHour,

    errorsPrevented: totalTraditionalCost * calculations.errorRateReduction,

    revenueIncrease:
      bookingsPerMonth * avgBookingValue * calculations.revenueIncrease,
  };

  const totalRentopiaGain =
    rentopiaGains.timeSavedValue +
    rentopiaGains.errorsPrevented +
    rentopiaGains.revenueIncrease;

  const netProfit = totalRentopiaGain - calculations.monthlyFee;
  const roi = ((netProfit / calculations.monthlyFee) * 100).toFixed(0);

  return (
    <section className="py-20 bg-gradient-to-br from-muted/30 to-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZGlhbW9uZHMiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgcGF0dGVyblRyYW5zZm9ybT0icm90YXRlKDQ1KSI+PHJlY3Qgd2lkdGg9IjIiIGhlaWdodD0iMiIgZmlsbD0iIzAwMCIgZmlsbC1vcGFjaXR5PSIwLjAzIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2RpYW1vbmRzKSIvPjwvc3ZnPg==')] opacity-50"></div>

      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-12 animate-fade-in-up">
          <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20 text-base px-4 py-2">
            <Calculator className="ml-2 h-4 w-4" />
            احسب توفيرك
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            كم يكلفك <span className="text-destructive">النظام التقليدي</span>؟
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            اكتشف التكلفة الحقيقية للنظام اليدوي وكم ستوفر مع Rentopia
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
          {/* Calculator Inputs */}
          <Card className="shadow-glow border-2">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-primary" />
                معلومات مكتبك
              </CardTitle>
              <CardDescription>
                أدخل بياناتك لحساب التوفير المتوقع
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* عدد السيارات */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">
                    عدد السيارات
                  </Label>
                  <Badge variant="outline" className="text-lg px-4 py-1">
                    {vehicles}
                  </Badge>
                </div>
                <Slider
                  value={[vehicles]}
                  onValueChange={(value) => setVehicles(value[0])}
                  min={5}
                  max={200}
                  step={5}
                  className="cursor-pointer"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>5</span>
                  <span>200</span>
                </div>
              </div>

              {/* عدد الحجوزات */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">
                    الحجوزات الشهرية
                  </Label>
                  <Badge variant="outline" className="text-lg px-4 py-1">
                    {bookingsPerMonth}
                  </Badge>
                </div>
                <Slider
                  value={[bookingsPerMonth]}
                  onValueChange={(value) => setBookingsPerMonth(value[0])}
                  min={20}
                  max={1000}
                  step={10}
                  className="cursor-pointer"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>20</span>
                  <span>1000</span>
                </div>
              </div>

              {/* متوسط قيمة الحجز */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">
                    متوسط قيمة الحجز (ريال)
                  </Label>
                  <Badge variant="outline" className="text-lg px-4 py-1">
                    {avgBookingValue}
                  </Badge>
                </div>
                <Slider
                  value={[avgBookingValue]}
                  onValueChange={(value) => setAvgBookingValue(value[0])}
                  min={100}
                  max={2000}
                  step={50}
                  className="cursor-pointer"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>100</span>
                  <span>2000</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="space-y-6">
            {/* تكاليف النظام التقليدي */}
            <Card className="border-destructive/30 shadow-card bg-gradient-to-br from-destructive/5 to-background">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  تكلفة النظام التقليدي شهرياً
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      وقت مهدر ({traditionalCosts.timeWasted.toFixed(0)} ساعة)
                    </span>
                  </div>
                  <span className="font-bold text-destructive">
                    {traditionalCosts.timeWastedCost.toFixed(0)} ر.س
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      حجوزات مزدوجة ({traditionalCosts.doubleBookings})
                    </span>
                  </div>
                  <span className="font-bold text-destructive">
                    {traditionalCosts.doubleBookingCost.toFixed(0)} ر.س
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">مخالفات ضائعة</span>
                  </div>
                  <span className="font-bold text-destructive">
                    {traditionalCosts.missedViolationsCost.toFixed(0)} ر.س
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground rotate-180" />
                    <span className="text-sm">فرص ضائعة</span>
                  </div>
                  <span className="font-bold text-destructive">
                    {traditionalCosts.lostRevenue.toFixed(0)} ر.س
                  </span>
                </div>
                <div className="border-t-2 pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">إجمالي الخسارة</span>
                    <span className="text-2xl font-bold text-destructive">
                      {totalTraditionalCost.toFixed(0)} ر.س
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* فوائد Rentopia */}
            <Card className="border-primary/30 shadow-glow bg-gradient-to-br from-primary/5 via-background to-secondary/5">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-primary">
                  <CheckCircle2 className="h-5 w-5" />
                  مع Rentopia
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <span className="text-sm">رسوم Rentopia الشهرية</span>
                  <span className="font-bold text-primary">
                    {calculations.monthlyFee} ر.س
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg">
                  <span className="text-sm font-semibold">
                    صافي التوفير الشهري
                  </span>
                  <span className="text-2xl font-bold text-primary">
                    {netProfit.toFixed(0)} ر.س
                  </span>
                </div>
                <div className="bg-gradient-to-r from-primary to-secondary p-4 rounded-xl text-white">
                  <div className="text-center">
                    <div className="text-sm opacity-90 mb-1">
                      العائد على الاستثمار (ROI)
                    </div>
                    <div className="text-5xl font-bold mb-2">{roi}%</div>
                    <div className="text-sm opacity-90">
                      توفير سنوي: {(netProfit * 12).toFixed(0)} ر.س
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <Button
                    className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-lg py-6 shadow-lg"
                    onClick={() => router.push("/register")}
                  >
                    <Sparkles className="ml-2 h-5 w-5" />
                    ابدأ التوفير الآن - تجربة مجانية
                    <ArrowLeft className="mr-2 h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Note */}
        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            💡 الحسابات بناءً على متوسطات السوق وتجارب عملائنا الحاليين
          </p>
        </div>
      </div>
    </section>
  );
};

export default ROICalculator;
