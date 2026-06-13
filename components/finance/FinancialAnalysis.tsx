import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle2, DollarSign, Calendar, Target, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface FinancialAnalysisProps {
  totalRevenue: number;
  totalExpenses: number;
  fixedExpenses: number;
  variableExpenses: number;
  maintenanceCosts: number;
}

export const FinancialAnalysis = ({
  totalRevenue,
  totalExpenses,
  fixedExpenses,
  variableExpenses,
  maintenanceCosts,
}: FinancialAnalysisProps) => {
  // Financial calculations
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  
  // Break-even point calculation
  // BEP = Fixed Costs / (Revenue - Variable Costs per unit)
  // For car rental: BEP in revenue = Fixed Costs / (1 - Variable Cost Ratio)
  const variableCostRatio = totalRevenue > 0 ? variableExpenses / totalRevenue : 0;
  const breakEvenRevenue = variableCostRatio < 1 ? fixedExpenses / (1 - variableCostRatio) : 0;
  const currentCoverage = breakEvenRevenue > 0 ? (totalRevenue / breakEvenRevenue) * 100 : 0;
  
  // Cash flow analysis
  const operatingCashFlow = totalRevenue - variableExpenses;
  const freeCashFlow = operatingCashFlow - fixedExpenses;
  
  // Monthly projections (simulated data for demonstration)
  const monthlyData = [
    { month: 'يناير', revenue: 45000, expenses: 38000, profit: 7000 },
    { month: 'فبراير', revenue: 52000, expenses: 39000, profit: 13000 },
    { month: 'مارس', revenue: totalRevenue, expenses: totalExpenses, profit: netProfit },
    { month: 'أبريل (متوقع)', revenue: totalRevenue * 1.1, expenses: totalExpenses * 1.05, profit: (totalRevenue * 1.1) - (totalExpenses * 1.05) },
  ];

  // Expense breakdown data
  const expenseBreakdown = [
    { name: 'مصاريف ثابتة', value: fixedExpenses, color: '#f97316' },
    { name: 'مصاريف متغيرة', value: variableExpenses, color: '#3b82f6' },
    { name: 'صيانة', value: maintenanceCosts, color: '#eab308' },
  ];

  // Revenue vs Expenses comparison
  const comparisonData = [
    { category: 'الإيرادات', amount: totalRevenue, color: '#10b981' },
    { category: 'المصاريف', amount: totalExpenses, color: '#ef4444' },
    { category: 'صافي الربح', amount: Math.max(0, netProfit), color: '#6366f1' },
  ];

  const isProfit = netProfit > 0;
  const isProfitable = currentCoverage > 100;

  return (
    <div className="space-y-6">
      {/* Financial Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={isProfit ? 'border-green-200 bg-green-50/50 dark:bg-green-900/10' : 'border-red-200 bg-red-50/50 dark:bg-red-900/10'}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">الحالة المالية</CardTitle>
              {isProfit ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600" />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
              {isProfit ? 'ربح' : 'خسارة'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {Math.abs(netProfit).toLocaleString()} ريال
            </p>
            <Badge className={`mt-2 ${isProfit ? 'bg-green-500/10 text-green-700' : 'bg-red-500/10 text-red-700'}`}>
              {isProfit ? '+' : '-'}{Math.abs(profitMargin).toFixed(1)}% هامش الربح
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">نقطة التعادل</CardTitle>
              <Target className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{breakEvenRevenue.toLocaleString()} ريال</div>
            <p className="text-xs text-muted-foreground mt-1">الإيرادات المطلوبة للتعادل</p>
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span>التغطية الحالية</span>
                <span className="font-bold">{currentCoverage.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${isProfitable ? 'bg-green-600' : 'bg-orange-600'}`}
                  style={{ width: `${Math.min(100, currentCoverage)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">التدفق النقدي الحر</CardTitle>
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${freeCashFlow > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {freeCashFlow.toLocaleString()} ريال
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              التدفق التشغيلي: {operatingCashFlow.toLocaleString()} ريال
            </p>
            <p className="text-xs text-muted-foreground">
              نسبة التدفق: {totalRevenue > 0 ? ((freeCashFlow / totalRevenue) * 100).toFixed(1) : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Key Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">إجمالي الإيرادات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-xl font-bold text-green-600">{totalRevenue.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">المصاريف الثابتة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-orange-600" />
              <span className="text-xl font-bold text-orange-600">{fixedExpenses.toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalRevenue > 0 ? ((fixedExpenses / totalRevenue) * 100).toFixed(1) : 0}% من الإيرادات
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">المصاريف المتغيرة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-blue-600" />
              <span className="text-xl font-bold text-blue-600">{variableExpenses.toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalRevenue > 0 ? ((variableExpenses / totalRevenue) * 100).toFixed(1) : 0}% من الإيرادات
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">إجمالي المصاريف</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <span className="text-xl font-bold text-red-600">{totalExpenses.toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalRevenue > 0 ? ((totalExpenses / totalRevenue) * 100).toFixed(1) : 0}% من الإيرادات
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue vs Expenses Trend */}
        <Card>
          <CardHeader>
            <CardTitle>اتجاه الإيرادات والمصروفات</CardTitle>
            <CardDescription>مقارنة شهرية للأداء المالي</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" name="إيرادات" strokeWidth={2} />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" name="مصاريف" strokeWidth={2} />
                <Line type="monotone" dataKey="profit" stroke="#6366f1" name="ربح" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expense Breakdown Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>توزيع المصروفات</CardTitle>
            <CardDescription>تحليل هيكل التكاليف</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expenseBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {expenseBreakdown.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value.toLocaleString()} ريال</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue vs Expenses Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>مقارنة الميزانية</CardTitle>
            <CardDescription>الإيرادات مقابل المصروفات</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" name="المبلغ (ريال)">
                  {comparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Financial Health Indicators */}
        <Card>
          <CardHeader>
            <CardTitle>مؤشرات الصحة المالية</CardTitle>
            <CardDescription>تقييم الأداء المالي</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">نسبة الربحية</span>
                <Badge className={profitMargin > 20 ? 'bg-green-500/10 text-green-700' : profitMargin > 0 ? 'bg-yellow-500/10 text-yellow-700' : 'bg-red-500/10 text-red-700'}>
                  {profitMargin.toFixed(1)}%
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${profitMargin > 20 ? 'bg-green-600' : profitMargin > 0 ? 'bg-yellow-600' : 'bg-red-600'}`}
                  style={{ width: `${Math.min(100, Math.max(0, profitMargin * 2))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">كفاءة التشغيل</span>
                <Badge className={variableCostRatio < 0.6 ? 'bg-green-500/10 text-green-700' : variableCostRatio < 0.8 ? 'bg-yellow-500/10 text-yellow-700' : 'bg-red-500/10 text-red-700'}>
                  {((1 - variableCostRatio) * 100).toFixed(1)}%
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${variableCostRatio < 0.6 ? 'bg-green-600' : variableCostRatio < 0.8 ? 'bg-yellow-600' : 'bg-red-600'}`}
                  style={{ width: `${(1 - variableCostRatio) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">التغطية المالية</span>
                <Badge className={currentCoverage > 150 ? 'bg-green-500/10 text-green-700' : currentCoverage > 100 ? 'bg-yellow-500/10 text-yellow-700' : 'bg-red-500/10 text-red-700'}>
                  {currentCoverage.toFixed(0)}%
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${currentCoverage > 150 ? 'bg-green-600' : currentCoverage > 100 ? 'bg-yellow-600' : 'bg-red-600'}`}
                  style={{ width: `${Math.min(100, currentCoverage / 2)}%` }}
                />
              </div>
            </div>

            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">الربح المستهدف (20%)</span>
                <span className="font-bold">{(totalRevenue * 0.2).toLocaleString()} ريال</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">الربح الفعلي</span>
                <span className={`font-bold ${netProfit > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfit.toLocaleString()} ريال
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">الفرق</span>
                <span className={`font-bold ${netProfit - (totalRevenue * 0.2) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {(netProfit - (totalRevenue * 0.2)).toLocaleString()} ريال
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>التوصيات المالية</CardTitle>
          <CardDescription>نصائح لتحسين الأداء المالي</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {!isProfitable && (
              <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-900 dark:text-red-100">تحذير: تحت نقطة التعادل</h4>
                  <p className="text-sm text-red-700 dark:text-red-200 mt-1">
                    الإيرادات الحالية ({totalRevenue.toLocaleString()} ريال) أقل من نقطة التعادل ({breakEvenRevenue.toLocaleString()} ريال). 
                    يجب زيادة الإيرادات بمقدار {(breakEvenRevenue - totalRevenue).toLocaleString()} ريال أو تقليل المصاريف.
                  </p>
                </div>
              </div>
            )}
            
            {variableCostRatio > 0.7 && (
              <div className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg border border-yellow-200">
                <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900 dark:text-yellow-100">تنبيه: نسبة المصاريف المتغيرة مرتفعة</h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-200 mt-1">
                    المصاريف المتغيرة تشكل {(variableCostRatio * 100).toFixed(0)}% من الإيرادات. 
                    حاول تحسين الكفاءة التشغيلية وتقليل التكاليف المتغيرة.
                  </p>
                </div>
              </div>
            )}

            {isProfitable && profitMargin > 20 && (
              <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-200">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-900 dark:text-green-100">ممتاز: أداء مالي قوي</h4>
                  <p className="text-sm text-green-700 dark:text-green-200 mt-1">
                    هامش الربح ({profitMargin.toFixed(1)}%) يتجاوز المستهدف. 
                    استمر في الحفاظ على هذا الأداء وفكر في التوسع.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200">
              <Target className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900 dark:text-blue-100">نصيحة: تحسين التدفق النقدي</h4>
                <p className="text-sm text-blue-700 dark:text-blue-200 mt-1">
                  راقب التدفق النقدي بشكل مستمر. التدفق الحر الحالي: {freeCashFlow.toLocaleString()} ريال.
                  {freeCashFlow < 0 && ' حاول تقليل المصاريف الثابتة أو زيادة معدل الإشغال.'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
