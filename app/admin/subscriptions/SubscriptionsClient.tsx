"use client";

import { useState } from "react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  cancelSubscription,
  createOrUpdateSubscription,
} from "@/actions/subscription-actions";

const statusColors = {
  active: "bg-green-500/10 text-green-700 dark:text-green-400",
  suspended: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
  expired: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const statusLabels = {
  active: "نشط",
  suspended: "معلق",
  cancelled: "ملغي",
  expired: "منتهي",
};

interface Subscription {
  _id: string;
  tenantId: any;
  planId: any;
  status: string;
  startDate: Date | string;
  endDate: Date | string;
  amount: number;
  autoRenew: boolean;
}

interface SubscriptionsClientProps {
  subscriptions: Subscription[];
  stats: {
    total: number;
    active: number;
    suspended: number;
    cancelled: number;
    expired: number;
    monthlyRevenue: number;
  };
}

export function SubscriptionsClient({
  subscriptions: initialSubscriptions,
  stats,
}: SubscriptionsClientProps) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(
    initialSubscriptions
  );

  const handleCancel = async (tenantId: string) => {
    try {
      const result = await cancelSubscription(tenantId);
      if (result.success && result.data) {
        // Update the subscription in state
        setSubscriptions((prev) =>
          prev.map((s) =>
            s.tenantId === tenantId || (s.tenantId as any)?._id === tenantId
              ? JSON.parse(JSON.stringify(result.data))
              : s
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إلغاء الاشتراك");
    }
  };

  const getTenantName = (tenant: any) => {
    if (!tenant) return "غير محدد";
    if (typeof tenant === "object") {
      return tenant.name || "غير محدد";
    }
    return tenant;
  };

  const getPlanName = (plan: any) => {
    if (!plan) return "غير محدد";
    if (typeof plan === "object") {
      return plan.name || "غير محدد";
    }
    return plan;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">إدارة الاشتراكات</h1>
          <p className="text-muted-foreground">
            متابعة اشتراكات المكاتب والخطط
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              إجمالي الاشتراكات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              نشطة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.active}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              معلقة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.suspended}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              ملغاة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats.cancelled}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              منتهية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {stats.expired}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              الإيرادات الشهرية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.monthlyRevenue.toLocaleString()} ريال
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الاشتراكات</CardTitle>
          <CardDescription>جميع الاشتراكات النشطة والملغاة</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المكتب</TableHead>
                <TableHead>الخطة</TableHead>
                <TableHead>تاريخ البداية</TableHead>
                <TableHead>تاريخ النهاية</TableHead>
                <TableHead>المبلغ</TableHead>
                <TableHead>التجديد التلقائي</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subscriptions.map((subscription) => (
                <TableRow key={subscription._id}>
                  <TableCell className="font-medium">
                    {getTenantName(subscription.tenantId)}
                  </TableCell>
                  <TableCell>{getPlanName(subscription.planId)}</TableCell>
                  <TableCell>
                    {new Date(subscription.startDate).toLocaleDateString("en-US")}
                  </TableCell>
                  <TableCell>
                    {new Date(subscription.endDate).toLocaleDateString("en-US")}
                  </TableCell>
                  <TableCell className="font-bold">
                    {subscription.amount.toLocaleString()} ريال
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {subscription.autoRenew ? "نعم" : "لا"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        statusColors[
                          subscription.status as keyof typeof statusColors
                        ] || statusColors.active
                      }
                    >
                      {statusLabels[subscription.status as keyof typeof statusLabels]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {subscription.status === "active" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleCancel(
                            typeof subscription.tenantId === "object"
                              ? subscription.tenantId._id
                              : subscription.tenantId
                          )
                        }
                      >
                        إلغاء
                      </Button>
                    )}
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

