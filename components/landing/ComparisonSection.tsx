import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  X, Check, AlertTriangle, Zap, Clock, Shield, 
  TrendingUp, Users, FileText, Calculator, Database,
  Activity, Target
} from 'lucide-react';

const ComparisonSection = () => {
  const comparisons = {
    daily: [
      {
        title: 'دقة الحجوزات',
        traditional: {
          icon: X,
          text: 'خطر الحجز المزدوج مرتفع جداً',
          issue: 'موظف يحجز سيارة على إكسل والآخر يحجزها على الورق'
        },
        rentopia: {
          icon: Check,
          text: 'مستحيل حدوث حجز مزدوج',
          benefit: 'النظام يقفل السيارة لحظياً في التقويم'
        }
      },
      {
        title: 'معرفة المتاح',
        traditional: {
          icon: X,
          text: 'بطيئة وغير دقيقة',
          issue: 'بحث يدوي في الجدول والتأكد من الصيانة والتنظيف'
        },
        rentopia: {
          icon: Check,
          text: 'لحظية ودقيقة 100%',
          benefit: 'لوحة تحكم توضح المتاح بناءً على جميع العوامل'
        }
      },
      {
        title: 'إصدار العقد',
        traditional: {
          icon: X,
          text: 'بطيء وعرضة للخطأ',
          issue: 'كتابة يدوية وحساب السعر يدوياً'
        },
        rentopia: {
          icon: Check,
          text: 'فوري ودقيق',
          benefit: 'إنشاء العقد بضغطة زر وحساب آلي للسعر'
        }
      }
    ],
    security: [
      {
        title: 'الوصول للبيانات',
        traditional: {
          icon: X,
          text: 'مقيد بالمكتب فقط',
          issue: 'لا يمكن العمل من المنزل أو المتابعة خارج الدوام'
        },
        rentopia: {
          icon: Check,
          text: 'وصول آمن من أي مكان',
          benefit: 'متابعة وإدارة كاملة عبر الإنترنت على مدار الساعة'
        }
      },
      {
        title: 'النسخ الاحتياطي',
        traditional: {
          icon: X,
          text: 'خطر فقدان البيانات',
          issue: 'حريق أو سرقة أو تلف الملفات = كارثة'
        },
        rentopia: {
          icon: Check,
          text: 'نسخ احتياطي آلي يومي',
          benefit: 'بياناتك محمية في السحابة ومشفرة'
        }
      },
      {
        title: 'صلاحيات المستخدمين',
        traditional: {
          icon: X,
          text: 'كل الموظفين يرون كل شيء',
          issue: 'لا يمكن إخفاء الأرباح أو المعلومات الحساسة'
        },
        rentopia: {
          icon: Check,
          text: 'تحكم كامل في الصلاحيات',
          benefit: 'كل موظف يرى فقط ما يحتاجه للعمل'
        }
      }
    ],
    financial: [
      {
        title: 'حساب الفاتورة النهائية',
        traditional: {
          icon: X,
          text: 'يدوي وعرضة للخطأ',
          issue: 'حساب الكيلومترات والوقود والتأخير يدوياً'
        },
        rentopia: {
          icon: Check,
          text: 'آلي ودقيق 100%',
          benefit: 'حساب فوري لجميع الرسوم بمجرد الاستلام'
        }
      },
      {
        title: 'إدارة المخالفات',
        traditional: {
          icon: X,
          text: 'كابوس إداري',
          issue: 'بحث يدوي في الأرشيف لمعرفة من كان يقود'
        },
        rentopia: {
          icon: Check,
          text: 'سهل وسريع',
          benefit: 'بحث برقم اللوحة يظهر العميل والعقد مباشرة'
        }
      },
      {
        title: 'التقارير المالية',
        traditional: {
          icon: X,
          text: 'شبه مستحيلة',
          issue: 'دمج ملفات الإيرادات والمصاريف يدوياً يستغرق أياماً'
        },
        rentopia: {
          icon: Check,
          text: 'بضغطة زر',
          benefit: 'تقرير ربحية كل سيارة فوراً مع تحليل مفصل'
        }
      }
    ],
    customer: [
      {
        title: 'سرعة الخدمة',
        traditional: {
          icon: X,
          text: '15-20 دقيقة لكل عملية',
          issue: 'العميل ينتظر أثناء الكتابة والحسابات اليدوية'
        },
        rentopia: {
          icon: Check,
          text: '2-3 دقائق فقط',
          benefit: 'خدمة سريعة تشعر العميل بالاحترافية'
        }
      },
      {
        title: 'دقة الفواتير',
        traditional: {
          icon: X,
          text: 'أخطاء متكررة',
          issue: 'جدال مع العملاء حول الحسابات'
        },
        rentopia: {
          icon: Check,
          text: 'دقة مطلقة',
          benefit: 'لا أخطاء، لا جدال، ثقة كاملة'
        }
      },
      {
        title: 'القائمة السوداء',
        traditional: {
          icon: X,
          text: 'صعب التذكر والمتابعة',
          issue: 'إعادة التأجير لعميل سيء بدون قصد'
        },
        rentopia: {
          icon: Check,
          text: 'تنبيه فوري',
          benefit: 'يمنع التأجير للعملاء السيئين آلياً'
        }
      }
    ],
    growth: [
      {
        title: 'قرارات الشراء',
        traditional: {
          icon: X,
          text: 'قرارات بناءً على "الشعور"',
          issue: 'لا تعرف أي السيارات أكثر ربحية'
        },
        rentopia: {
          icon: Check,
          text: 'قرارات مبنية على بيانات',
          benefit: 'أرقام دقيقة عن ربحية كل سيارة'
        }
      },
      {
        title: 'التوسع في الفروع',
        traditional: {
          icon: X,
          text: 'معقد جداً',
          issue: 'صعوبة مراقبة عدة فروع بطريقة يدوية'
        },
        rentopia: {
          icon: Check,
          text: 'سهل وسلس',
          benefit: 'إدارة جميع الفروع من مكان واحد'
        }
      },
      {
        title: 'التحليل والتطوير',
        traditional: {
          icon: X,
          text: 'غير متاح',
          issue: 'لا توجد رؤية واضحة لنقاط القوة والضعف'
        },
        rentopia: {
          icon: Check,
          text: 'تحليلات ذكية',
          benefit: 'توقعات ورؤى تساعدك على النمو'
        }
      }
    ]
  };

  const tabsData = [
    { value: 'daily', label: 'الإدارة اليومية', icon: Clock },
    { value: 'security', label: 'الأمان والوصول', icon: Shield },
    { value: 'financial', label: 'التحليلات المالية', icon: Calculator },
    { value: 'customer', label: 'تجربة العميل', icon: Users },
    { value: 'growth', label: 'النمو والتوسع', icon: TrendingUp }
  ];

  return (
    <section className="py-20 bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLW9wYWNpdHk9IjAuMDMiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50"></div>
      
      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-16 animate-fade-in-up">
          <Badge className="mb-4 bg-destructive/10 text-destructive border-destructive/20 text-base px-4 py-2">
            <AlertTriangle className="ml-2 h-4 w-4" />
            لماذا تبقى في الماضي؟
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="text-muted-foreground line-through">النظام التقليدي</span>
            <br />
            <span className="bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent">
              مقابل Rentopia
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            الفارق بين إدارة العمل بـ <span className="text-destructive font-bold">"رد الفعل"</span> وإدارته بـ <span className="text-primary font-bold">"الفعل الاستباقي"</span>
          </p>
        </div>

        {/* Comparison Tabs */}
        <Tabs defaultValue="daily" className="max-w-7xl mx-auto" dir="rtl">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 gap-2 mb-8 h-auto bg-muted/50 p-2">
            {tabsData.map((tab) => (
              <TabsTrigger 
                key={tab.value} 
                value={tab.value}
                className="flex items-center gap-2 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <tab.icon className="h-4 w-4" />
                <span className="hidden md:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.entries(comparisons).map(([key, items]) => (
            <TabsContent key={key} value={key} className="space-y-6 animate-fade-in">
              {items.map((comparison, index) => (
                <Card 
                  key={index} 
                  className="overflow-hidden border-2 shadow-card hover:shadow-glow transition-all duration-300"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-0">
                    <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
                      {/* Traditional System Side */}
                      <div className="p-6 md:p-8 bg-muted/20 hover:bg-muted/30 transition-colors">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="bg-destructive/10 p-3 rounded-xl">
                            <X className="h-6 w-6 text-destructive" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold mb-2 text-muted-foreground">
                              {comparison.title}
                            </h3>
                            <Badge variant="outline" className="text-destructive border-destructive/30 bg-destructive/5">
                              النظام التقليدي
                            </Badge>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <p className="text-lg font-semibold text-destructive">
                            {comparison.traditional.text}
                          </p>
                          <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3">
                            <p className="text-sm text-muted-foreground flex items-start gap-2">
                              <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive flex-shrink-0" />
                              <span>{comparison.traditional.issue}</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Rentopia Side */}
                      <div className="p-6 md:p-8 bg-gradient-to-br from-primary/5 via-background to-secondary/5 hover:from-primary/10 hover:to-secondary/10 transition-colors">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="bg-primary/10 p-3 rounded-xl">
                            <Check className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold mb-2">
                              {comparison.title}
                            </h3>
                            <Badge className="bg-primary/10 text-primary border-primary/20">
                              نظام Rentopia
                            </Badge>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <p className="text-lg font-semibold text-primary">
                            {comparison.rentopia.text}
                          </p>
                          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                            <p className="text-sm flex items-start gap-2">
                              <Zap className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                              <span className="font-medium">{comparison.rentopia.benefit}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          ))}
        </Tabs>

        {/* Key Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-5xl mx-auto">
          <Card className="text-center p-6 shadow-card hover:shadow-glow transition-all hover:-translate-y-1">
            <Clock className="h-10 w-10 text-primary mx-auto mb-3" />
            <div className="text-3xl font-bold text-primary mb-1">70%</div>
            <div className="text-sm text-muted-foreground">توفير في الوقت</div>
          </Card>
          <Card className="text-center p-6 shadow-card hover:shadow-glow transition-all hover:-translate-y-1">
            <TrendingUp className="h-10 w-10 text-secondary mx-auto mb-3" />
            <div className="text-3xl font-bold text-secondary mb-1">35%</div>
            <div className="text-sm text-muted-foreground">زيادة الإيرادات</div>
          </Card>
          <Card className="text-center p-6 shadow-card hover:shadow-glow transition-all hover:-translate-y-1">
            <Target className="h-10 w-10 text-primary mx-auto mb-3" />
            <div className="text-3xl font-bold text-primary mb-1">0%</div>
            <div className="text-sm text-muted-foreground">أخطاء في الحجوزات</div>
          </Card>
          <Card className="text-center p-6 shadow-card hover:shadow-glow transition-all hover:-translate-y-1">
            <Activity className="h-10 w-10 text-secondary mx-auto mb-3" />
            <div className="text-3xl font-bold text-secondary mb-1">24/7</div>
            <div className="text-sm text-muted-foreground">وصول من أي مكان</div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default ComparisonSection;