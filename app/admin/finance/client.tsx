"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  restoreTransaction,
} from "@/actions/transaction-actions";
import { TransactionDialog } from "@/components/admin/TransactionDialog";
import { RotateCcw } from "lucide-react";

interface Transaction {
  _id: string;
  name: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: Date | string;
  description?: string;
  tenantId?: any;
  isActive?: boolean;
}

interface FinanceClientProps {
  transactions: Transaction[];
  tenants: Array<{
    _id: string;
    name: string;
  }>;
}

const typeColors = {
  income: "bg-green-500/10 text-green-700 dark:text-green-400",
  expense: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const typeLabels = {
  income: "دخل",
  expense: "مصروف",
};

export function FinanceClient({
  transactions: initialTransactions,
  tenants,
}: FinanceClientProps) {
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesType = typeFilter === "all" || transaction.type === typeFilter;
    const matchesSearch =
      transaction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (transaction.description &&
        transaction.description
          .toLowerCase()
          .includes(searchTerm.toLowerCase()));

    return matchesType && matchesSearch;
  });

  // Filter out deleted transactions from stats (only count active ones)
  const activeTransactions = transactions.filter((t) => t.isActive !== false);

  const handleSave = async (transactionData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any } = {
        success: false,
        message: "",
      };

      if (selectedTransaction) {
        result = await updateTransaction(
          selectedTransaction._id,
          transactionData
        );
        if (result.success && result.data) {
          setTransactions((prev) =>
            prev.map((t) =>
              t._id === selectedTransaction._id
                ? JSON.parse(JSON.stringify(result.data))
                : t
            )
          );
        }
      } else {
        result = await createTransaction(transactionData);
        if (result.success && result.data) {
          setTransactions((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedTransaction(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحفظ");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedTransaction) return;

    try {
      const result = await deleteTransaction(selectedTransaction._id);
      if (result.success) {
        // Update transaction status in state (soft delete)
        setTransactions((prev) =>
          prev.map((t) =>
            t._id === selectedTransaction._id ? { ...t, isActive: false } : t
          )
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedTransaction(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (transactionId: string) => {
    try {
      const result = await restoreTransaction(transactionId);
      if (result.success && result.data) {
        // Update the transaction in state
        setTransactions((prev) =>
          prev.map((t) =>
            t._id === transactionId
              ? JSON.parse(JSON.stringify(result.data))
              : t
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الاستعادة");
    }
  };

  // Calculate totals (only from active transactions)
  const totalIncome = activeTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = activeTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const netAmount = totalIncome - totalExpense;

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة المعاملات المالية</h1>
            <p className="text-muted-foreground">
              إدارة جميع المعاملات المالية (دخل ومصروفات)
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedTransaction(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة معاملة جديدة
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الدخل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {totalIncome.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي المصروفات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {totalExpense.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                صافي المبلغ
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${
                  netAmount >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {netAmount.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Input
                  placeholder="بحث عن معاملة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="تصفية حسب النوع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الأنواع</SelectItem>
                  <SelectItem value="income">دخل</SelectItem>
                  <SelectItem value="expense">مصروف</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>الفئة</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>المكتب</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => (
                  <TableRow
                    key={transaction._id}
                    className={
                      transaction.isActive === false ? "opacity-60" : ""
                    }
                  >
                    <TableCell className="font-medium">
                      {transaction.name}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          typeColors[
                            transaction.type as keyof typeof typeColors
                          ]
                        }
                      >
                        {transaction.type === "income" ? (
                          <TrendingUp className="h-3 w-3 ml-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 ml-1" />
                        )}
                        {
                          typeLabels[
                            transaction.type as keyof typeof typeLabels
                          ]
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>{transaction.category}</TableCell>
                    <TableCell
                      className={
                        transaction.type === "income"
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {transaction.amount.toLocaleString()} ريال
                    </TableCell>
                    <TableCell>
                      {new Date(transaction.date).toLocaleDateString(
                        "en-US-u-ca-gregory"
                      )}
                    </TableCell>
                    <TableCell>{transaction.tenantId?.name || "-"}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {transaction.isActive === false ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRestore(transaction._id)}
                            title="استعادة المعاملة"
                          >
                            <RotateCcw className="h-4 w-4 text-green-600" />
                          </Button>
                        ) : (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedTransaction(transaction);
                                setDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedTransaction(transaction);
                                setDeleteOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredTransactions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm || typeFilter !== "all"
                  ? "لا توجد نتائج تطابق البحث"
                  : "لا توجد معاملات"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transaction={selectedTransaction}
        onSave={handleSave}
        tenants={tenants}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف المعاملة"
        description="هل أنت متأكد من حذف هذه المعاملة؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
