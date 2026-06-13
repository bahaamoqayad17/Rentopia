"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Car, Sparkles, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const Register = () => {
  const [formData, setFormData] = useState({
    companyName: "",
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast.error("كلمة المرور غير متطابقة");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }

    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.companyName);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("mobile_number", formData.phone);
      formDataToSend.append("password", formData.password);
      formDataToSend.append("commercial_number", formData.companyName); // Use company name as commercial number for now
      formDataToSend.append("role", "owner");

      const response = await fetch("/api/auth/register", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await response.json();

      if (data.status) {
        toast.success(data.message || "تم إنشاء الحساب بنجاح!");
        setTimeout(() => {
          router.push("/rental");
        }, 1000);
      } else {
        const errorMessages: Record<string, string> = {
          alreadyTaken: "البريد الإلكتروني أو رقم الجوال مستخدم من قبل",
        };
        toast.error(
          errorMessages[data.error] || data.error || "حدث خطأ أثناء التسجيل"
        );
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-primary via-primary/90 to-secondary p-4"
      dir="rtl"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

      <div className="container mx-auto py-8 relative">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-center">
          {/* Left Side - Benefits */}
          <div className="text-white space-y-8 hidden lg:block">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                  <Car className="h-8 w-8" />
                </div>
                <h1 className="text-4xl font-bold">رنتوبيا</h1>
              </div>
              <h2 className="text-3xl font-bold leading-tight">
                ابدأ تجربتك المجانية لمدة 14 يوماً
              </h2>
              <p className="text-xl text-white/90">
                انضم لمئات المكاتب الناجحة التي تستخدم رنتوبيا
              </p>
            </div>

            <div className="space-y-4">
              {[
                { icon: CheckCircle2, text: "إعداد سريع في أقل من 5 دقائق" },
                { icon: CheckCircle2, text: "لا حاجة لبطاقة ائتمانية" },
                { icon: CheckCircle2, text: "دعم فني مجاني 24/7" },
                { icon: CheckCircle2, text: "تدريب شامل على النظام" },
                { icon: CheckCircle2, text: "إلغاء في أي وقت بدون قيود" },
              ].map((benefit, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 text-white/95"
                >
                  <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                    <benefit.icon className="h-5 w-5" />
                  </div>
                  <span className="text-lg">{benefit.text}</span>
                </div>
              ))}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="flex items-center gap-4 mb-3">
                <Sparkles className="h-6 w-6 text-secondary" />
                <p className="text-xl font-bold">عرض خاص!</p>
              </div>
              <p className="text-white/90">
                احصل على{" "}
                <span className="font-bold text-secondary">خصم 20%</span> على
                الاشتراك السنوي عند التسجيل الآن
              </p>
            </div>
          </div>

          {/* Right Side - Registration Form */}
          <Card className="w-full shadow-2xl">
            <CardHeader className="text-center space-y-2">
              <CardTitle className="text-3xl">إنشاء حساب جديد</CardTitle>
              <CardDescription className="text-base">
                املأ البيانات التالية لبدء تجربتك المجانية
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* اسم المكتب */}
                <div className="space-y-2">
                  <Label htmlFor="companyName" className="text-base">
                    اسم المكتب أو الشركة{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="companyName"
                    type="text"
                    placeholder="مثال: مؤسسة النجوم للتأجير"
                    value={formData.companyName}
                    onChange={(e) =>
                      handleChange("companyName", e.target.value)
                    }
                    required
                    className="text-right"
                  />
                </div>

                {/* اسم المالك */}
                <div className="space-y-2">
                  <Label htmlFor="ownerName" className="text-base">
                    اسم المالك أو المدير{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="ownerName"
                    type="text"
                    placeholder="مثال: محمد أحمد"
                    value={formData.ownerName}
                    onChange={(e) => handleChange("ownerName", e.target.value)}
                    required
                    className="text-right"
                  />
                </div>

                {/* البريد الإلكتروني */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-base">
                    البريد الإلكتروني{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@company.com"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    required
                    dir="ltr"
                    className="text-right"
                  />
                </div>

                {/* رقم الجوال */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-base">
                    رقم الجوال <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="05xxxxxxxx"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    required
                    dir="ltr"
                    className="text-right"
                  />
                </div>

                {/* كلمة المرور */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-base">
                    كلمة المرور <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="8 أحرف على الأقل"
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    required
                    dir="ltr"
                    minLength={8}
                  />
                  <p className="text-xs text-muted-foreground">
                    يجب أن تحتوي على 8 أحرف على الأقل
                  </p>
                </div>

                {/* تأكيد كلمة المرور */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-base">
                    تأكيد كلمة المرور{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="أعد إدخال كلمة المرور"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      handleChange("confirmPassword", e.target.value)
                    }
                    required
                    dir="ltr"
                  />
                </div>

                {/* زر التسجيل */}
                <Button
                  type="submit"
                  className="w-full text-lg py-6 bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    "جاري إنشاء الحساب..."
                  ) : (
                    <>
                      <Sparkles className="ml-2 h-5 w-5" />
                      ابدأ تجربتك المجانية الآن
                      <ArrowLeft className="mr-2 h-5 w-5" />
                    </>
                  )}
                </Button>

                {/* رابط تسجيل الدخول */}
                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    لديك حساب بالفعل؟{" "}
                    <Button
                      type="button"
                      variant="link"
                      className="p-0 h-auto text-primary font-semibold"
                      onClick={() => router.push("/login")}
                    >
                      تسجيل الدخول
                    </Button>
                  </p>
                </div>

                {/* ملاحظة */}
                <p className="text-xs text-center text-muted-foreground pt-2">
                  بالتسجيل، أنت توافق على{" "}
                  <a href="#" className="text-primary hover:underline">
                    الشروط والأحكام
                  </a>{" "}
                  و
                  <a href="#" className="text-primary hover:underline">
                    {" "}
                    سياسة الخصوصية
                  </a>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;
