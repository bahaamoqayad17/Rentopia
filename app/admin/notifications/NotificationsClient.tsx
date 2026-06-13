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
import { Textarea } from "@/components/ui/textarea";
import {
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  Send,
  Settings as SettingsIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface NotificationsClientProps {
  recentNotifications: any[];
}

export function NotificationsClient({
  recentNotifications,
}: NotificationsClientProps) {
  const handleSaveNotifications = () => {
    toast.success("تم حفظ إعدادات الإشعارات بنجاح");
  };

  const handleSendNotification = () => {
    toast.success("تم إرسال الإشعار بنجاح");
  };

  const typeColors = {
    system: "bg-blue-500/10 text-blue-700",
    subscription: "bg-green-500/10 text-green-700",
    security: "bg-red-500/10 text-red-700",
    maintenance: "bg-yellow-500/10 text-yellow-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">مركز الإشعارات</h1>
        <p className="text-muted-foreground">إدارة الإشعارات والتنبيهات</p>
      </div>

      {/* Notification Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              إشعارات مرسلة
            </CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-muted-foreground">هذا الشهر</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">عبر البريد</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">892</div>
            <p className="text-xs text-muted-foreground">معدل فتح 68%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">عبر SMS</CardTitle>
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">355</div>
            <p className="text-xs text-muted-foreground">معدل فتح 92%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">عبر النظام</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-muted-foreground">جميع الإشعارات</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Send Notification */}
        <Card>
          <CardHeader>
            <CardTitle>إرسال إشعار</CardTitle>
            <CardDescription>إرسال إشعار لجميع المستخدمين</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">العنوان</Label>
              <Input id="title" placeholder="عنوان الإشعار" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">الرسالة</Label>
              <Textarea
                id="message"
                placeholder="محتوى الإشعار"
                rows={4}
              />
            </div>
            <Button onClick={handleSendNotification} className="w-full">
              <Send className="ml-2 h-4 w-4" />
              إرسال
            </Button>
          </CardContent>
        </Card>

        {/* Recent Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>الإشعارات الأخيرة</CardTitle>
            <CardDescription>آخر الإشعارات المرسلة</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentNotifications.map((notification, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{notification.title}</p>
                      <Badge
                        className={
                          typeColors[
                            notification.type as keyof typeof typeColors
                          ]
                        }
                      >
                        {notification.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {notification.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

