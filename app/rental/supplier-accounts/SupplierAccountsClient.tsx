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
import { Download, TrendingUp, TrendingDown, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Supplier {
  _id: string;
  name: string;
  totalTransactions: number;
  totalCost: number;
  totalRevenue: number;
  profit: number;
  pendingPayments: number;
  lastTransaction: string;
}

interface Transaction {
  _id: string;
  supplierId: string;
  vehicleId: string;
  vehicleDetails: string;
  startDate: string;
  endDate: string;
  costPrice: number;
  salePrice: number;
  profit: number;
  status: string;
}

interface SupplierAccountsClientProps {
  suppliers: Supplier[];
  transactions: Transaction[];
}

export function SupplierAccountsClient({
  suppliers,
  transactions,
}: SupplierAccountsClientProps) {
  const handleExport = () => {
    toast.success("جاري تصدير البيانات...");
  };

  const statusColors: Record<string, string> = {
    completed: "bg-green-500/10 text-green-700",
    active: "bg-blue-500/10 text-blue-700",
    pending_payment: "bg-yellow-500/10 text-yellow-700",
  };

  const statusLabels: Record<string, string> = {
    completed: "مكتمل",
    active: "نشط",
    pending_payment: "في انتظار الدفع",
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">حسابات الموردين</h1>
          <p className="text-muted-foreground">
            متابعة المعاملات المالية مع الموردين
          </p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="ml-2 h-4 w-4" />
          تصدير التقرير
        </Button>
      </div>

      {/* Suppliers Summary */}
      <div className="grid gap-6 md:grid-cols-4">
        {suppliers.map((supplier) => (
          <Card key={supplier._id}>
            <CardHeader>
              <CardTitle className="text-lg">{supplier.name}</CardTitle>
              <CardDescription>
                {supplier.totalTransactions} معاملة
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">إجمالي التكلفة</span>
                <span className="font-bold text-red-600">
                  {supplier.totalCost.toLocaleString()} ريال
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">إجمالي الإيرادات</span>
                <span className="font-bold text-green-600">
                  {supplier.totalRevenue.toLocaleString()} ريال
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-sm font-medium">صافي الربح</span>
                <span className="font-bold text-lg">
                  {supplier.profit.toLocaleString()} ريال
                </span>
              </div>
              {supplier.pendingPayments > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">مدفوعات معلقة</span>
                  <Badge className="bg-yellow-500/10 text-yellow-700">
                    {supplier.pendingPayments.toLocaleString()} ريال
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>المعاملات</CardTitle>
          <CardDescription>جميع المعاملات مع الموردين</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المورد</TableHead>
                <TableHead>السيارة</TableHead>
                <TableHead>من</TableHead>
                <TableHead>إلى</TableHead>
                <TableHead>سعر التكلفة</TableHead>
                <TableHead>سعر البيع</TableHead>
                <TableHead>الربح</TableHead>
                <TableHead>الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction._id}>
                  <TableCell>{transaction.supplierId}</TableCell>
                  <TableCell>{transaction.vehicleDetails}</TableCell>
                  <TableCell>
                    {new Date(transaction.startDate).toLocaleDateString("en-US")}
                  </TableCell>
                  <TableCell>
                    {new Date(transaction.endDate).toLocaleDateString("en-US")}
                  </TableCell>
                  <TableCell className="font-bold">
                    {transaction.costPrice.toLocaleString()} ريال
                  </TableCell>
                  <TableCell className="font-bold">
                    {transaction.salePrice.toLocaleString()} ريال
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {transaction.profit > 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span
                        className={
                          transaction.profit > 0
                            ? "font-bold text-green-600"
                            : "font-bold text-red-600"
                        }
                      >
                        {transaction.profit.toLocaleString()} ريال
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        statusColors[transaction.status] || statusColors.completed
                      }
                    >
                      {statusLabels[transaction.status] || transaction.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

