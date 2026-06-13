"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Car,
  Calendar,
  Users,
  TrendingUp,
  Shield,
  Globe,
  CheckCircle2,
  Star,
  ArrowLeft,
  Zap,
  BarChart3,
  Clock,
  HeadphonesIcon,
  Sparkles,
  Award,
  Target,
} from "lucide-react";
import ComparisonSection from "@/components/landing/ComparisonSection";
import ROICalculator from "@/components/landing/ROICalculator";
import { useRouter } from "next/navigation";

interface LandingClientProps {
  stats: {
    totalTenants: number;
    totalVehicles: number;
    totalBookings: number;
    uptime: string;
  } | null;
  plans: Array<{
    _id: string | any;
    name: string;
    description?: string;
    price: number;
    billingCycle: string;
    maxVehicles: number;
    maxUsers: number;
    features: string[];
    isActive: boolean;
  }>;
}

export default function LandingClient({ stats, plans }: LandingClientProps) {
  const router = useRouter();

  const features = [
    {
      icon: Car,
      title: "إدارة الأسطول",
      description:
        "إدارة شاملة لجميع السيارات مع متابعة دقيقة للحالة والصيانة والوثائق",
    },
    {
      icon: Calendar,
      title: "الحجوزات الذكية",
      description: "نظام حجوزات متقدم مع تقويم زمني تفاعلي وإدارة ذكية للعقود",
    },
    {
      icon: Users,
      title: "إدارة العملاء",
      description:
        "قاعدة بيانات متكاملة للعملاء مع سجل كامل للعمليات والمعاملات",
    },
    {
      icon: TrendingUp,
      title: "تقارير مالية",
      description:
        "تقارير تفصيلية وتحليلات عميقة عن الإيرادات والمصروفات والأداء",
    },
    {
      icon: Shield,
      title: "أمان متقدم",
      description:
        "حماية عالية المستوى للبيانات مع صلاحيات مرنة ومتعددة المستويات",
    },
    {
      icon: Globe,
      title: "سوق مشترك",
      description: "تبادل السيارات مع المكاتب الأخرى بأسعار تنافسية وشروط مرنة",
    },
  ];

  // Format stats with real data
  const displayStats = stats
    ? [
        {
          value: `${stats.totalTenants.toLocaleString()}+`,
          label: "مكتب تأجير",
        },
        {
          value: `${stats.totalVehicles.toLocaleString()}+`,
          label: "سيارة مُدارة",
        },
        {
          value: `${stats.totalBookings.toLocaleString()}+`,
          label: "حجز ناجح",
        },
        {
          value: stats.uptime,
          label: "وقت التشغيل",
        },
      ]
    : [
        { value: "500+", label: "مكتب تأجير" },
        { value: "50K+", label: "سيارة مُدارة" },
        { value: "1M+", label: "حجز ناجح" },
        { value: "99.9%", label: "وقت التشغيل" },
      ];

  const howItWorks = [
    {
      step: "01",
      title: "سجّل مجاناً",
      description: "إنشاء حساب مجاني خلال دقائق بدون الحاجة لبطاقة ائتمانية",
    },
    {
      step: "02",
      title: "أضف أسطولك",
      description: "أضف سياراتك وفروعك وموظفيك بسهولة من خلال واجهة بديهية",
    },
    {
      step: "03",
      title: "ابدأ الإدارة",
      description: "استقبل الحجوزات وأدر عملياتك بكفاءة عالية من أي مكان",
    },
    {
      step: "04",
      title: "نمو مستمر",
      description: "استفد من التحليلات والتقارير لتطوير أعمالك باستمرار",
    },
  ];

  const testimonials = [
    {
      name: "محمد السعيد",
      company: "مؤسسة الأمل للتأجير",
      text: "رنتوبيا غيّر طريقة إدارتنا للمكتب بالكامل. زادت إيراداتنا 40% في 6 أشهر فقط!",
      rating: 5,
    },
    {
      name: "فاطمة أحمد",
      company: "شركة النجوم المتحدة",
      text: "أفضل نظام استخدمته للتأجير. سهل وسريع ويوفر الكثير من الوقت والجهد.",
      rating: 5,
    },
    {
      name: "خالد العتيبي",
      company: "مؤسسة الفخامة",
      text: "الدعم الفني ممتاز والنظام احترافي جداً. أنصح به بشدة لأي مكتب تأجير.",
      rating: 5,
    },
  ];

  const benefits = [
    { icon: Zap, text: "توفير 70% من الوقت في العمليات اليومية" },
    { icon: BarChart3, text: "زيادة الإيرادات بمعدل 35% في السنة الأولى" },
    { icon: Clock, text: "متابعة فورية للحجوزات والسيارات 24/7" },
    { icon: HeadphonesIcon, text: "دعم فني متواصل باللغة العربية" },
  ];

  // Format plans from database or use default
  const pricingPlans =
    plans.length > 0
      ? plans.map((plan, index) => ({
          name: plan.name,
          price: plan.price === 0 ? "مجاني" : plan.price.toString(),
          period: plan.billingCycle === "monthly" ? "شهرياً" : "سنوياً",
          description: plan.description || "",
          features: plan.features || [],
          popular: index === 1, // Mark middle plan as popular
        }))
      : [
          {
            name: "المبتدئ",
            price: "499",
            period: "شهرياً",
            description: "مثالي للمكاتب الصغيرة",
            features: [
              "حتى 20 سيارة",
              "مستخدم واحد",
              "الدعم الأساسي",
              "تقارير أساسية",
              "تطبيق الموبايل",
            ],
            popular: false,
          },
          {
            name: "المحترف",
            price: "999",
            period: "شهرياً",
            description: "الأكثر شعبية للمكاتب المتوسطة",
            features: [
              "حتى 100 سيارة",
              "5 مستخدمين",
              "دعم أولوية",
              "تقارير متقدمة",
              "تطبيق الموبايل",
              "السوق المشترك",
              "إدارة متعددة الفروع",
            ],
            popular: true,
          },
          {
            name: "المؤسسات",
            price: "مخصص",
            period: "حسب الحاجة",
            description: "للمؤسسات الكبرى",
            features: [
              "سيارات غير محدودة",
              "مستخدمين غير محدودين",
              "دعم VIP مخصص",
              "تقارير وتحليلات مخصصة",
              "تطبيق الموبايل",
              "جميع المميزات",
              "تدريب مخصص",
              "تكامل API",
            ],
            popular: false,
          },
        ];

  return (
    <div className="min-h-screen" dir="rtl">
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

        <div className="container mx-auto px-4 py-24 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in-up">
            <Badge className="bg-white/20 text-white border-white/30 text-base px-4 py-2 hover:bg-white/30">
              <Sparkles className="ml-2 h-4 w-4" />
              النظام الأول في المملكة
            </Badge>

            <div className="flex justify-center mb-8">
              <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-sm shadow-glow animate-float">
                <Car className="h-20 w-20" />
              </div>
            </div>

            <h1 className="text-6xl md:text-7xl font-bold leading-tight">
              رنتوبيا
            </h1>

            <p className="text-2xl md:text-3xl text-white/95 font-medium">
              المنصة الأذكى لإدارة مكاتب تأجير السيارات
            </p>

            <p className="text-xl text-white/85 max-w-2xl mx-auto leading-relaxed">
              نظام سحابي متكامل يمكّنك من إدارة أسطولك، حجوزاتك، عملائك وفروعك
              بكفاءة استثنائية. انضم لمئات المكاتب التي تثق بنا!
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 text-lg px-10 py-7 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                onClick={() => router.push("/register")}
              >
                <Sparkles className="ml-2 h-5 w-5" />
                ابدأ تجربة مجانية 14 يوم
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-10 py-7 bg-white/10 hover:bg-white/20 border-white/30 text-white backdrop-blur-sm"
                onClick={() => router.push("/login")}
              >
                تسجيل الدخول
                <ArrowLeft className="mr-2 h-5 w-5" />
              </Button>
            </div>

            <p className="text-sm text-white/70 pt-4">
              ✨ بدون الحاجة لبطاقة ائتمانية • إلغاء في أي وقت
            </p>
          </div>
        </div>

        {/* Wave Separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z"
              fill="currentColor"
              className="text-background"
            />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {displayStats.map((stat, index) => (
              <div
                key={index}
                className="text-center animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-6 shadow-card">
                  <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                    {stat.value}
                  </div>
                  <div className="text-muted-foreground font-medium">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              <Target className="ml-2 h-4 w-4" />
              لماذا رنتوبيا؟
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              فوائد حقيقية ونتائج ملموسة
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              انضم لمئات المكاتب التي حققت نمواً استثنائياً مع رنتوبيا
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {benefits.map((benefit, index) => (
              <Card
                key={index}
                className="shadow-card hover:shadow-glow transition-all duration-300 hover:-translate-y-1 border-2"
              >
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="bg-primary/10 p-4 rounded-xl">
                    <benefit.icon className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-lg font-medium">{benefit.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <ComparisonSection />

      {/* ROI Calculator */}
      <ROICalculator />

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20">
              <Award className="ml-2 h-4 w-4" />
              المميزات
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              كل ما تحتاجه في مكان واحد
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              أدوات قوية ومتكاملة لإدارة احترافية وسلسة
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="group hover:shadow-glow transition-all duration-300 hover:-translate-y-2 border-2 gradient-card"
              >
                <CardHeader>
                  <div className="bg-gradient-to-br from-primary to-secondary w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                    <feature.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl mb-2">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              <Zap className="ml-2 h-4 w-4" />
              سهل وسريع
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              كيف يعمل النظام؟
            </h2>
            <p className="text-xl text-muted-foreground">
              ابدأ العمل في 4 خطوات بسيطة
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {howItWorks.map((step, index) => (
              <div key={index} className="relative">
                <Card className="shadow-card hover:shadow-glow transition-all duration-300 h-full">
                  <CardContent className="p-6 text-center">
                    <div className="text-6xl font-bold text-primary/20 mb-4">
                      {step.step}
                    </div>
                    <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
                {index < howItWorks.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -left-8 transform -translate-y-1/2">
                    <ArrowLeft className="h-8 w-8 text-primary/30" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20">
              <Star className="ml-2 h-4 w-4" />
              آراء العملاء
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              ماذا يقول عملاؤنا؟
            </h2>
            <p className="text-xl text-muted-foreground">
              قصص نجاح حقيقية من مكاتب رائدة
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="shadow-card hover:shadow-glow transition-all duration-300 hover:-translate-y-2"
              >
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-5 w-5 fill-secondary text-secondary"
                      />
                    ))}
                  </div>
                  <p className="text-lg mb-6 leading-relaxed">
                    {testimonial.text}
                  </p>
                  <div className="border-t pt-4">
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.company}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              <TrendingUp className="ml-2 h-4 w-4" />
              الأسعار
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              خطط تناسب جميع الأحجام
            </h2>
            <p className="text-xl text-muted-foreground">
              اختر الخطة المناسبة لحجم أعمالك
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <Card
                key={index}
                className={`shadow-card hover:shadow-glow transition-all duration-300 hover:-translate-y-2 relative ${
                  plan.popular ? "border-primary border-2 scale-105" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-2 shadow-lg">
                      الأكثر شعبية
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-8">
                  <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                  <CardDescription className="text-base mb-6">
                    {plan.description}
                  </CardDescription>
                  <div className="mb-4">
                    <span className="text-5xl font-bold text-primary">
                      {plan.price}
                    </span>
                    {plan.price !== "مخصص" && plan.price !== "مجاني" && (
                      <span className="text-muted-foreground mr-2">ريال</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{plan.period}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? "bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                        : ""
                    }`}
                    variant={plan.popular ? "default" : "outline"}
                    size="lg"
                    onClick={() => router.push("/register")}
                  >
                    {plan.price === "مخصص" ? "تواصل معنا" : "ابدأ الآن"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 gradient-hero text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
        <div className="container mx-auto px-4 text-center relative">
          <div className="max-w-3xl mx-auto space-y-8">
            <Badge className="bg-white/20 text-white border-white/30 text-base px-4 py-2">
              <Sparkles className="ml-2 h-4 w-4" />
              ابدأ الآن
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight">
              جاهز لتحويل مكتبك إلى التالي؟
            </h2>
            <p className="text-xl text-white/90 leading-relaxed">
              انضم لمئات المكاتب الناجحة وابدأ رحلتك نحو الإدارة الاحترافية
              اليوم
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 text-lg px-10 py-7 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                onClick={() => router.push("/register")}
              >
                <Sparkles className="ml-2 h-5 w-5" />
                ابدأ تجربتك المجانية
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-10 py-7 bg-white/10 hover:bg-white/20 border-white/30 text-white backdrop-blur-sm"
              >
                تحدث مع فريق المبيعات
                <ArrowLeft className="mr-2 h-5 w-5" />
              </Button>
            </div>
            <p className="text-sm text-white/70 pt-2">
              ✨ 14 يوم تجربة مجانية • بدون بطاقة ائتمانية • دعم 24/7
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <Car className="h-6 w-6 text-primary" />
                </div>
                <span className="text-xl font-bold">رنتوبيا</span>
              </div>
              <p className="text-muted-foreground">
                المنصة الأذكى لإدارة مكاتب تأجير السيارات في المملكة
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">المنتج</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    المميزات
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    الأسعار
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    التحديثات
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">الشركة</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    من نحن
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    المدونة
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    الوظائف
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">الدعم</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    مركز المساعدة
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    تواصل معنا
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors">
                    الشروط والأحكام
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-muted-foreground">
            <p>© 2025 رنتوبيا. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
