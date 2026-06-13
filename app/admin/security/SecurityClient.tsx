"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Shield,
  Lock,
  Key,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface SecurityClientProps {
  securityLogs: any[];
}

export function SecurityClient({ securityLogs }: SecurityClientProps) {
  const handleSaveSecurity = () => {
    toast.success("تم حفظ إعدادات الأمان بنجاح");
  };

  const statusColors = {
    success: "bg-green-500/10 text-green-700",
    danger: "bg-red-500/10 text-red-700",
    warning: "bg-yellow-500/10 text-yellow-700",
    info: "bg-blue-500/10 text-blue-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">الأمان والحماية</h1>
        <p className="text-muted-foreground">
          إدارة إعدادات الأمان والمراقبة
        </p>
      </div>

      {/* Security Overview */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">حالة النظام</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">آمن</div>
            <p className="text-xs text-muted-foreground">
              جميع الفحوصات تمت بنجاح
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              محاولات الدخول الفاشلة
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">12</div>
            <p className="text-xs text-muted-foreground">آخر 24 ساعة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">جلسات نشطة</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">285</div>
            <p className="text-xs text-muted-foreground">مستخدمين نشطين</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">آخر تحديث</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">✓</div>
            <p className="text-xs text-muted-foreground">منذ دقيقة</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle>إعدادات الأمان</CardTitle>
            <CardDescription>تكوين إعدادات الأمان الأساسية</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>المصادقة الثنائية</Label>
                <p className="text-sm text-muted-foreground">
                  تفعيل المصادقة الثنائية لجميع المستخدمين
                </p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>تقييد IP</Label>
                <p className="text-sm text-muted-foreground">
                  السماح فقط بعناوين IP محددة
                </p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>تسجيل جميع الأنشطة</Label>
                <p className="text-sm text-muted-foreground">
                  تسجيل جميع العمليات الحساسة
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Button onClick={handleSaveSecurity} className="w-full">
              حفظ الإعدادات
            </Button>
          </CardContent>
        </Card>

        {/* Security Logs */}
        <Card>
          <CardHeader>
            <CardTitle>سجل الأمان</CardTitle>
            <CardDescription>آخر الأحداث الأمنية</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الحدث</TableHead>
                  <TableHead>المستخدم</TableHead>
                  <TableHead>الوقت</TableHead>
                  <TableHead>الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {securityLogs.map((log, index) => (
                  <TableRow key={index}>
                    <TableCell>{log.event}</TableCell>
                    <TableCell>{log.user}</TableCell>
                    <TableCell>{log.time}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          statusColors[
                            log.status as keyof typeof statusColors
                          ]
                        }
                      >
                        {log.status}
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

