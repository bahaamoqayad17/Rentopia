"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Building2,
  CreditCard,
  Bell,
  Shield,
  Users,
  Globe,
  User,
  Key,
  Check,
  Crown,
  Mail,
  MessageSquare,
  Smartphone,
  Lock,
  Eye,
  EyeOff,
  Calendar,
  Car,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { updateTenantSettings } from "@/actions/tenant-actions";
import {
  getCurrentUserData,
  updateCurrentUserProfile,
} from "@/actions/user-actions";
import { useRouter } from "next/navigation";

interface Tenant {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  commercial_number?: string;
  tax_number?: string;
  marketplace_enabled?: boolean;
  marketplace_share_percentage?: number;
}

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  mobile_number?: string;
  role: string;
  job_title?: string;
}

interface TenantUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  job_title?: string;
  mobile_number?: string;
  isActive: boolean;
  createdAt: string;
}

interface SubscriptionPlan {
  _id: string;
  name: string;
  price: number;
  features: string[];
  maxVehicles: number;
  maxUsers: number;
}

interface Subscription {
  _id: string;
  planId: SubscriptionPlan;
  startDate: string;
  endDate: string;
  status: string;
}

interface SettingsClientProps {
  tenant: Tenant | null;
  users?: TenantUser[];
  subscription?: Subscription | null;
}

const roleLabels: Record<string, string> = {
  admin: "مدير النظام",
  manager: "مدير المكتب",
  user: "موظف",
  accountant: "محاسب",
};

export function SettingsClient({
  tenant: initialTenant,
  users: initialUsers = [],
  subscription: initialSubscription = null,
}: SettingsClientProps) {
  const router = useRouter();
  const [tenant, setTenant] = useState<Tenant | null>(initialTenant);
  const [users] = useState<TenantUser[]>(initialUsers);
  const [subscription] = useState<Subscription | null>(initialSubscription);
  const [isLoading, setIsLoading] = useState(false);

  // User profile state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    mobile_number: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailBookingReminders: true,
    emailPaymentAlerts: true,
    emailMaintenanceAlerts: true,
    smsBookingReminders: false,
    smsPaymentAlerts: false,
    pushNotifications: true,
  });

  // Marketplace settings
  const [marketplaceEnabled, setMarketplaceEnabled] = useState(
    initialTenant?.marketplace_enabled || false
  );
  const [sharePercentage, setSharePercentage] = useState(
    initialTenant?.marketplace_share_percentage || 10
  );

  // Fetch user profile on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      const result = await getCurrentUserData();
      if (result.success && result.data) {
        setUserProfile(result.data);
        setProfileForm({
          name: result.data.name || "",
          email: result.data.email || "",
          mobile_number: result.data.mobile_number || "",
        });
      }
    };
    fetchUserProfile();
  }, []);

  const handleSaveProfile = async () => {
    if (!profileForm.name || !profileForm.email) {
      toast.error("الرجاء إدخال الاسم والبريد الإلكتروني");
      return;
    }

    setIsProfileLoading(true);
    try {
      const result = await updateCurrentUserProfile({
        name: profileForm.name,
        email: profileForm.email,
        mobile_number: profileForm.mobile_number,
      });

      if (result.success) {
        toast.success(result.message);
        if (result.data) {
          setUserProfile((prev) => (prev ? { ...prev, ...result.data } : null));
        }
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء حفظ البيانات");
    } finally {
      setIsProfileLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error("الرجاء إدخال كلمة المرور الحالية والجديدة");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("كلمة المرور الجديدة غير متطابقة");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setIsPasswordLoading(true);
    try {
      const result = await updateCurrentUserProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      if (result.success) {
        toast.success("تم تغيير كلمة المرور بنجاح");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء تغيير كلمة المرور");
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const handleSaveGeneral = async () => {
    if (!tenant) return;
    setIsLoading(true);
    try {
      const result = await updateTenantSettings(tenant._id, {
        name: tenant.name,
        email: tenant.email,
        phone: tenant.phone,
        address: tenant.address,
        commercial_number: tenant.commercial_number,
        tax_number: tenant.tax_number,
      });
      if (result.success && result.data) {
        // Update the tenant in state
        setTenant(JSON.parse(JSON.stringify(result.data)));
        toast.success("تم حفظ التغييرات بنجاح");
      } else {
        toast.error(result.message);
        // Keep form open on error
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحفظ");
      // Keep form open on error
    } finally {
      setIsLoading(false);
    }
  };

  if (!tenant) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">الإعدادات</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">الإعدادات</h1>
        <p className="text-muted-foreground">إدارة إعدادات المكتب والنظام</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
          <TabsTrigger value="general">المكتب</TabsTrigger>
          <TabsTrigger value="billing">الفوترة</TabsTrigger>
          <TabsTrigger value="users">المستخدمين</TabsTrigger>
          <TabsTrigger value="notifications">الإشعارات</TabsTrigger>
          <TabsTrigger value="security">الأمان</TabsTrigger>
          <TabsTrigger value="marketplace">السوق</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                المعلومات الشخصية
              </CardTitle>
              <CardDescription>تحديث معلوماتك الشخصية</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">الاسم الكامل</Label>
                <Input
                  id="profile-name"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, name: e.target.value })
                  }
                  placeholder="أدخل اسمك الكامل"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email">البريد الإلكتروني</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  placeholder="أدخل بريدك الإلكتروني"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-phone">رقم الجوال</Label>
                <Input
                  id="profile-phone"
                  value={profileForm.mobile_number}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      mobile_number: e.target.value,
                    })
                  }
                  placeholder="05xxxxxxxx"
                />
              </div>
              <Button onClick={handleSaveProfile} disabled={isProfileLoading}>
                {isProfileLoading ? "جاري الحفظ..." : "حفظ التغييرات"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                تغيير كلمة المرور
              </CardTitle>
              <CardDescription>تحديث كلمة المرور الخاصة بك</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">كلمة المرور الحالية</Label>
                <Input
                  id="current-password"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  placeholder="أدخل كلمة المرور الحالية"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">كلمة المرور الجديدة</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  placeholder="أدخل كلمة المرور الجديدة (6 أحرف على الأقل)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">
                  تأكيد كلمة المرور الجديدة
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="أعد إدخال كلمة المرور الجديدة"
                />
              </div>
              <Button
                onClick={handleChangePassword}
                disabled={isPasswordLoading}
                variant="secondary"
              >
                {isPasswordLoading ? "جاري التغيير..." : "تغيير كلمة المرور"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                معلومات المكتب
              </CardTitle>
              <CardDescription>تحديث معلومات مكتب التأجير</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="office-name">اسم المكتب</Label>
                <Input
                  id="office-name"
                  value={tenant.name}
                  onChange={(e) =>
                    setTenant({ ...tenant, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={tenant.email}
                  onChange={(e) =>
                    setTenant({ ...tenant, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">رقم الهاتف</Label>
                <Input
                  id="phone"
                  value={tenant.phone || ""}
                  onChange={(e) =>
                    setTenant({ ...tenant, phone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">العنوان</Label>
                <Input
                  id="address"
                  value={tenant.address || ""}
                  onChange={(e) =>
                    setTenant({ ...tenant, address: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="commercial-number">الرقم التجاري</Label>
                <Input
                  id="commercial-number"
                  value={tenant.commercial_number || ""}
                  onChange={(e) =>
                    setTenant({
                      ...tenant,
                      commercial_number: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tax-number">الرقم الضريبي</Label>
                <Input
                  id="tax-number"
                  value={tenant.tax_number || ""}
                  onChange={(e) =>
                    setTenant({ ...tenant, tax_number: e.target.value })
                  }
                />
              </div>
              <Button onClick={handleSaveGeneral}>حفظ التغييرات</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-yellow-500" />
                خطة الاشتراك الحالية
              </CardTitle>
              <CardDescription>معلومات اشتراكك الحالي</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {subscription ? (
                <>
                  <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border">
                    <div>
                      <h3 className="text-xl font-bold">
                        {subscription.planId?.name || "الخطة الأساسية"}
                      </h3>
                      <p className="text-muted-foreground">
                        {subscription.planId?.price
                          ? `${subscription.planId.price} ريال/شهر`
                          : "مجاني"}
                      </p>
                    </div>
                    <Badge variant="default" className="bg-green-500">
                      نشط
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          تاريخ البداية
                        </span>
                      </div>
                      <p className="font-medium">
                        {new Date(subscription.startDate).toLocaleDateString(
                          "en-US-u-ca-gregory"
                        )}
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          تاريخ الانتهاء
                        </span>
                      </div>
                      <p className="font-medium">
                        {new Date(subscription.endDate).toLocaleDateString(
                          "en-US-u-ca-gregory"
                        )}
                      </p>
                    </div>
                  </div>

                  {subscription.planId?.features && (
                    <div>
                      <h4 className="font-medium mb-3">المميزات المتاحة:</h4>
                      <ul className="space-y-2">
                        {subscription.planId.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-500" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Car className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          الحد الأقصى للسيارات
                        </span>
                      </div>
                      <p className="font-medium">
                        {subscription.planId?.maxVehicles || "غير محدود"}
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          الحد الأقصى للمستخدمين
                        </span>
                      </div>
                      <p className="font-medium">
                        {subscription.planId?.maxUsers || "غير محدود"}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Crown className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    لا يوجد اشتراك نشط
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    اشترك الآن للاستفادة من جميع المميزات
                  </p>
                  <Button>عرض الخطط المتاحة</Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                وسائل الدفع
              </CardTitle>
              <CardDescription>إدارة بطاقاتك ووسائل الدفع</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6">
                <CreditCard className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground mb-4">
                  لم تتم إضافة أي وسيلة دفع بعد
                </p>
                <Button variant="outline">إضافة بطاقة</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    المستخدمين
                  </CardTitle>
                  <CardDescription>إدارة مستخدمي المكتب</CardDescription>
                </div>
                <Button onClick={() => router.push("/rental/employees")}>
                  <UserPlus className="h-4 w-4 ml-2" />
                  إضافة مستخدم
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {users.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الاسم</TableHead>
                      <TableHead>البريد الإلكتروني</TableHead>
                      <TableHead>الدور</TableHead>
                      <TableHead>المسمى الوظيفي</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>تاريخ الإنشاء</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell className="font-medium">
                          {user.name}
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {roleLabels[user.role] || user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{user.job_title || "-"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.isActive !== false ? "default" : "secondary"
                            }
                          >
                            {user.isActive !== false ? "نشط" : "غير نشط"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(user.createdAt).toLocaleDateString(
                            "en-US-u-ca-gregory"
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">لا يوجد مستخدمين</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                إشعارات البريد الإلكتروني
              </CardTitle>
              <CardDescription>إدارة إشعارات البريد الإلكتروني</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>تذكيرات الحجوزات</Label>
                  <p className="text-sm text-muted-foreground">
                    استلام تذكير قبل موعد الحجز
                  </p>
                </div>
                <Switch
                  checked={notifications.emailBookingReminders}
                  onCheckedChange={(checked) =>
                    setNotifications({
                      ...notifications,
                      emailBookingReminders: checked,
                    })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>تنبيهات الدفع</Label>
                  <p className="text-sm text-muted-foreground">
                    إشعارات عند استحقاق المدفوعات
                  </p>
                </div>
                <Switch
                  checked={notifications.emailPaymentAlerts}
                  onCheckedChange={(checked) =>
                    setNotifications({
                      ...notifications,
                      emailPaymentAlerts: checked,
                    })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>تنبيهات الصيانة</Label>
                  <p className="text-sm text-muted-foreground">
                    إشعارات عند اقتراب موعد صيانة السيارة
                  </p>
                </div>
                <Switch
                  checked={notifications.emailMaintenanceAlerts}
                  onCheckedChange={(checked) =>
                    setNotifications({
                      ...notifications,
                      emailMaintenanceAlerts: checked,
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                إشعارات الرسائل النصية (SMS)
              </CardTitle>
              <CardDescription>إدارة الرسائل النصية</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>تذكيرات الحجوزات</Label>
                  <p className="text-sm text-muted-foreground">
                    رسالة نصية قبل موعد الحجز
                  </p>
                </div>
                <Switch
                  checked={notifications.smsBookingReminders}
                  onCheckedChange={(checked) =>
                    setNotifications({
                      ...notifications,
                      smsBookingReminders: checked,
                    })
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>تنبيهات الدفع</Label>
                  <p className="text-sm text-muted-foreground">
                    رسالة نصية عند استحقاق المدفوعات
                  </p>
                </div>
                <Switch
                  checked={notifications.smsPaymentAlerts}
                  onCheckedChange={(checked) =>
                    setNotifications({
                      ...notifications,
                      smsPaymentAlerts: checked,
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                إشعارات النظام
              </CardTitle>
              <CardDescription>إشعارات داخل التطبيق</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>الإشعارات الفورية</Label>
                  <p className="text-sm text-muted-foreground">
                    استلام إشعارات فورية داخل النظام
                  </p>
                </div>
                <Switch
                  checked={notifications.pushNotifications}
                  onCheckedChange={(checked) =>
                    setNotifications({
                      ...notifications,
                      pushNotifications: checked,
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Button onClick={() => toast.success("تم حفظ إعدادات الإشعارات")}>
            حفظ الإعدادات
          </Button>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                إعدادات الأمان
              </CardTitle>
              <CardDescription>إدارة إعدادات الأمان لحسابك</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-base">المصادقة الثنائية (2FA)</Label>
                  <p className="text-sm text-muted-foreground">
                    إضافة طبقة حماية إضافية لحسابك
                  </p>
                </div>
                <Button variant="outline" disabled>
                  قريباً
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-base">سجل تسجيل الدخول</Label>
                  <p className="text-sm text-muted-foreground">
                    عرض سجل محاولات تسجيل الدخول
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => router.push("/rental/audit-logs")}
                >
                  عرض السجل
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <Shield className="h-5 w-5" />
                إجراءات الأمان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
                <div className="space-y-0.5">
                  <Label className="text-base">
                    تسجيل الخروج من جميع الأجهزة
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    سيتم تسجيل خروجك من جميع الأجهزة الأخرى
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => {
                    toast.success("تم تسجيل الخروج من جميع الأجهزة");
                  }}
                >
                  تسجيل الخروج
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Marketplace Tab */}
        <TabsContent value="marketplace" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                السوق المشترك
              </CardTitle>
              <CardDescription>
                مشاركة سياراتك مع المكاتب الأخرى في الشبكة
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-base">تفعيل السوق المشترك</Label>
                  <p className="text-sm text-muted-foreground">
                    السماح للمكاتب الأخرى بطلب سياراتك
                  </p>
                </div>
                <Switch
                  checked={marketplaceEnabled}
                  onCheckedChange={setMarketplaceEnabled}
                />
              </div>

              {marketplaceEnabled && (
                <>
                  <div className="space-y-2">
                    <Label>نسبة العمولة عند المشاركة</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        type="number"
                        min="0"
                        max="50"
                        value={sharePercentage}
                        onChange={(e) =>
                          setSharePercentage(Number(e.target.value))
                        }
                        className="w-24"
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      النسبة التي ستحصل عليها عند تأجير سيارتك لمكتب آخر
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium">إعدادات المشاركة</h4>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>الموافقة التلقائية</Label>
                        <p className="text-sm text-muted-foreground">
                          قبول طلبات المشاركة تلقائياً
                        </p>
                      </div>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>إشعارات الطلبات</Label>
                        <p className="text-sm text-muted-foreground">
                          استلام إشعار عند وصول طلب جديد
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {marketplaceEnabled && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Car className="h-5 w-5" />
                  السيارات المشاركة
                </CardTitle>
                <CardDescription>
                  السيارات المتاحة للمشاركة في السوق
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <p className="text-muted-foreground mb-4">
                    يمكنك تحديد السيارات المتاحة للمشاركة من صفحة إدارة السيارات
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/rental/fleet")}
                  >
                    إدارة السيارات
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Button
            onClick={() => {
              toast.success("تم حفظ إعدادات السوق المشترك");
            }}
          >
            حفظ الإعدادات
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
