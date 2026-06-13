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
  CreditCard,
  DollarSign,
  TrendingUp,
  Download,
  Receipt,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

interface Subscription {
  office: string;
  plan: string;
  price: number;
  status: string;
  nextBilling: string;
  users: number;
}

interface Invoice {
  id: string;
  office: string;
  amount: number;
  date: string;
  status: string;
}

interface BillingClientProps {
  subscriptions: Subscription[];
  recentInvoices: Invoice[];
  totalMRR: number;
  totalRevenue: number;
}

export function BillingClient({
  subscriptions,
  recentInvoices,
  totalMRR,
  totalRevenue,
}: BillingClientProps) {
  const handleExportInvoices = () => {
    toast.success("جاري تصدير الفواتير...");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">الفواتير والفوترة</h1>
          <p className="text-muted-foreground">
            إدارة الفواتير والاشتراكات والمدفوعات
          </p>
        </div>
        <Button variant="outline" onClick={handleExportInvoices}>
          <Download className="ml-2 h-4 w-4" />
          تصدير الفواتير
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">MRR</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalMRR.toLocaleString()} ريال
            </div>
            <p className="text-xs text-muted-foreground">الإيرادات الشهرية</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {totalRevenue.toLocaleString()} ريال
            </div>
            <p className="text-xs text-muted-foreground">هذا الشهر</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الاشتراكات النشطة</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {subscriptions.filter((s) => s.status === "active").length}
            </div>
            <p className="text-xs text-muted-foreground">من {subscriptions.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Subscriptions */}
        <Card>
          <CardHeader>
            <CardTitle>الاشتراكات</CardTitle>
            <CardDescription>قائمة جميع الاشتراكات</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المكتب</TableHead>
                  <TableHead>الخطة</TableHead>
                  <TableHead>السعر</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الفوترة القادمة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.map((sub) => (
                  <TableRow key={sub.office}>
                    <TableCell className="font-medium">{sub.office}</TableCell>
                    <TableCell>{sub.plan}</TableCell>
                    <TableCell>{sub.price.toLocaleString()} ريال</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          sub.status === "active"
                            ? "bg-green-500/10 text-green-700"
                            : "bg-yellow-500/10 text-yellow-700"
                        }
                      >
                        {sub.status === "active" ? "نشط" : "تجريبي"}
                      </Badge>
                    </TableCell>
                    <TableCell>{sub.nextBilling}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Invoices */}
        <Card>
          <CardHeader>
            <CardTitle>الفواتير الأخيرة</CardTitle>
            <CardDescription>آخر الفواتير الصادرة</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الفاتورة</TableHead>
                  <TableHead>المكتب</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono">{invoice.id}</TableCell>
                    <TableCell>{invoice.office}</TableCell>
                    <TableCell className="font-bold">
                      {invoice.amount.toLocaleString()} ريال
                    </TableCell>
                    <TableCell>{invoice.date}</TableCell>
                    <TableCell>
                      <Badge className="bg-green-500/10 text-green-700">
                        {invoice.status === "paid" ? "مدفوع" : invoice.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

