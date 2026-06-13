"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";
import { ExpenseDialog } from "@/components/finance/ExpenseDialog";
import { FinancialAnalysis } from "@/components/finance/FinancialAnalysis";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createExpense,
  updateExpense,
  deleteExpense,
} from "@/actions/finance-actions";

const categoryLabels: Record<string, string> = {
  maintenance: "صيانة",
  salary: "رواتب",
  insurance: "تأمين",
  fuel: "وقود",
  rent: "إيجار",
  subscription: "اشتراكات",
  utilities: "خدمات",
  other: "أخرى",
};

const categoryColors: Record<string, string> = {
  maintenance: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  salary: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  insurance: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  fuel: "bg-green-500/10 text-green-700 dark:text-green-400",
  rent: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  subscription: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
  utilities: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  other: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

interface Expense {
  _id: string;
  description: string;
  amount: number;
  category: string;
  expenseType?: string;
  date: Date | string;
}

interface CompletedBooking {
  _id: string;
  bookingNumber: string;
  vehicleId: any;
  customerId: any;
  startDate: Date | string;
  endDate: Date | string;
  checkinDate?: Date | string;
  totalAmount: number;
  paymentMethod?: string;
}

interface FinanceClientProps {
  expenses: Expense[];
  completedBookings: CompletedBooking[];
  financialStats: {
    revenue: number;
    expenses: number;
    netProfit: number;
    profitMargin: number;
    expensesByCategory: any[];
    expensesByType: any[];
  };
  employees: Array<{
    _id: string;
    name: string;
    position?: string;
  }>;
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
  }>;
}

export function FinanceClient({
  expenses: initialExpenses,
  completedBookings: initialBookings,
  financialStats,
  employees,
  branches,
}: FinanceClientProps) {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [completedBookings] = useState<CompletedBooking[]>(initialBookings);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Calculate totals from actual data
  const totalRevenue = completedBookings.reduce(
    (sum, booking) => sum + (booking.totalAmount || 0),
    0
  );
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + (expense.amount || 0),
    0
  );
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const handleSave = async (expenseData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any };
      if (selectedExpense) {
        result = await updateExpense(selectedExpense._id, expenseData);
        if (result.success && result.data) {
          // Update the expense in state
          setExpenses((prev) =>
            prev.map((e) =>
              e._id === selectedExpense._id
                ? JSON.parse(JSON.stringify(result.data))
                : e
            )
          );
        }
      } else {
        result = await createExpense(expenseData);
        if (result.success && result.data) {
          // Add new expense to state
          setExpenses((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedExpense(null);
      } else {
        toast.error(result.message);
        // Keep modal open on error
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحفظ");
      // Keep modal open on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedExpense) return;

    try {
      const result = await deleteExpense(selectedExpense._id);
      if (result.success) {
        // Remove expense from state
        setExpenses((prev) =>
          prev.filter((e) => e._id !== selectedExpense._id)
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedExpense(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة المالية</h1>
            <p className="text-muted-foreground">متابعة الإيرادات والمصروفات</p>
          </div>
          <Button
            onClick={() => {
              setSelectedExpense(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة مصروف
          </Button>
        </div>

        {/* Financial Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                الإيرادات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {totalRevenue.toLocaleString()} ريال
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {completedBookings.length} حجز مكتمل
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                المصروفات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {totalExpenses.toLocaleString()} ريال
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {expenses.length} مصروف
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                صافي الربح
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  netProfit >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {netProfit.toLocaleString()} ريال
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                هامش الربح: {profitMargin.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="revenue" className="space-y-4">
          <TabsList>
            <TabsTrigger value="revenue">الإيرادات</TabsTrigger>
            <TabsTrigger value="expenses">المصروفات</TabsTrigger>
            <TabsTrigger value="analysis">التحليل المالي</TabsTrigger>
          </TabsList>

          <TabsContent value="revenue" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>سجل الإيرادات (الحجوزات المكتملة)</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>رقم الحجز</TableHead>
                      <TableHead>العميل</TableHead>
                      <TableHead>السيارة</TableHead>
                      <TableHead>المبلغ</TableHead>
                      <TableHead>طريقة الدفع</TableHead>
                      <TableHead>تاريخ الاستلام</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {completedBookings.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center text-muted-foreground"
                        >
                          لا توجد إيرادات مسجلة
                        </TableCell>
                      </TableRow>
                    ) : (
                      completedBookings.map((booking) => (
                        <TableRow key={booking._id}>
                          <TableCell className="font-mono">
                            #{booking.bookingNumber}
                          </TableCell>
                          <TableCell>
                            {typeof booking.customerId === "object"
                              ? booking.customerId?.name || "غير محدد"
                              : "غير محدد"}
                          </TableCell>
                          <TableCell>
                            {typeof booking.vehicleId === "object"
                              ? `${booking.vehicleId?.brand || ""} ${
                                  booking.vehicleId?.model || ""
                                }`.trim() || "غير محدد"
                              : "غير محدد"}
                          </TableCell>
                          <TableCell className="font-bold text-green-600">
                            {booking.totalAmount.toLocaleString()} ريال
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {booking.paymentMethod === "cash"
                                ? "نقدي"
                                : booking.paymentMethod === "visa"
                                ? "فيزا"
                                : booking.paymentMethod === "electronic"
                                ? "تحويل إلكتروني"
                                : "غير محدد"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {booking.checkinDate
                              ? new Date(
                                  booking.checkinDate
                                ).toLocaleDateString("en-US")
                              : new Date(booking.endDate).toLocaleDateString(
                                  "en-US"
                                )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>سجل المصروفات</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>النوع</TableHead>
                      <TableHead>الوصف</TableHead>
                      <TableHead>المبلغ</TableHead>
                      <TableHead>الفئة</TableHead>
                      <TableHead>التاريخ</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((expense) => (
                      <TableRow key={expense._id}>
                        <TableCell>
                          <Badge variant="outline">
                            {expense.expenseType === "fixed" ? "ثابت" : "متغير"}
                          </Badge>
                        </TableCell>
                        <TableCell>{expense.description}</TableCell>
                        <TableCell className="font-bold">
                          {expense.amount.toLocaleString()} ريال
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              categoryColors[expense.category] ||
                              categoryColors.other
                            }
                          >
                            {categoryLabels[expense.category] ||
                              expense.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(expense.date).toLocaleDateString("en-US")}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedExpense(expense);
                                setDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedExpense(expense);
                                setDeleteOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis">
            <FinancialAnalysis
              totalRevenue={financialStats?.revenue || 0}
              totalExpenses={financialStats?.expenses || 0}
              fixedExpenses={
                financialStats?.expensesByType?.find(
                  (e: any) => e._id === "fixed"
                )?.total || 0
              }
              variableExpenses={
                financialStats?.expensesByType?.find(
                  (e: any) => e._id === "variable"
                )?.total || 0
              }
              maintenanceCosts={
                financialStats?.expensesByCategory?.find(
                  (e: any) => e._id === "maintenance"
                )?.total || 0
              }
            />
          </TabsContent>
        </Tabs>
      </div>

      <ExpenseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        expense={
          selectedExpense
            ? ({ ...selectedExpense, id: selectedExpense._id } as any)
            : undefined
        }
        onSave={handleSave}
        employees={employees}
        branches={branches}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف المصروف"
        description="هل أنت متأكد من حذف هذا المصروف؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
