import { useForm } from "react-hook-form";
import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface User {
  _id?: string;
  name?: string;
  email?: string;
  mobile_number?: string;
  job_number?: string;
  location?: string;
  job_title?: string;
  role?: string;
  isActive?: boolean;
  branchId?: any;
  tenantId?: any;
}

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  onSave: (user: Partial<User>) => void;
  tenantId?: string;
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
  }>;
  tenants?: Array<{
    _id: string;
    name: string;
    email: string;
  }>;
  isLoading?: boolean;
}

const getDefaultFormData = () => ({
  name: "",
  email: "",
  password: "",
  mobile_number: "",
  job_number: "",
  location: "",
  job_title: "",
  role: "employee",
  isActive: true,
  branchId: "",
  tenantId: "",
});

// Helper function to extract ID from object or string
const extractId = (value: any): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    return value._id?.toString() || value.id?.toString() || "";
  }
  return "";
};

export const UserDialog = ({
  open,
  onOpenChange,
  user,
  onSave,
  tenantId,
  branches,
  tenants = [],
  isLoading = false,
}: UserDialogProps) => {
  const { register, handleSubmit, watch, setValue, reset } = useForm({
    defaultValues: getDefaultFormData(),
  });

  const selectedRole = watch("role");
  const selectedStatus = watch("isActive");
  const selectedBranchId = watch("branchId");
  const selectedTenantId = watch("tenantId");

  // Update form data when user prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (user) {
        const userData = {
          name: user.name || "",
          email: user.email || "",
          password: "",
          mobile_number: user.mobile_number || "",
          job_number: user.job_number || "",
          location: user.location || "",
          job_title: user.job_title || "",
          role: user.role || "employee",
          isActive: user.isActive !== undefined ? user.isActive : true,
          branchId: extractId(user.branchId) || "",
          tenantId: extractId(user.tenantId) || tenantId || "",
        };
        reset(userData);
      } else {
        const defaultData = getDefaultFormData();
        reset({
          ...defaultData,
          tenantId: tenantId || "",
        });
      }
    }
  }, [user, open, reset, tenantId]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      reset(getDefaultFormData());
    }
  }, [open, reset]);

  const onSubmit = (data: any) => {
    if (isLoading) return;
    
    // For new users, require tenant selection if tenants list is provided
    if (!user && tenants && tenants.length > 0 && !data.tenantId && data.role !== 'admin') {
      toast.error('يرجى اختيار المكتب للمستخدم');
      return;
    }

    onSave({
      ...data,
      tenantId: data.tenantId || tenantId || extractId(user?.tenantId),
      isActive: data.isActive !== undefined ? data.isActive : true,
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {user ? "تعديل مستخدم" : "إضافة مستخدم جديد"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>الاسم الكامل *</Label>
            <Input
              {...register("name", { required: true })}
              placeholder="أدخل الاسم الكامل"
            />
          </div>

          <div className="space-y-2">
            <Label>البريد الإلكتروني *</Label>
            <Input
              {...register("email", { required: true })}
              type="email"
              placeholder="example@domain.com"
            />
          </div>

          {!user && (
            <div className="space-y-2">
              <Label>كلمة المرور *</Label>
              <Input
                {...register("password", { required: !user, minLength: 6 })}
                type="password"
                placeholder="كلمة المرور (6 أحرف على الأقل)"
                minLength={6}
              />
              <p className="text-sm text-muted-foreground">
                كلمة المرور يجب أن تكون 6 أحرف على الأقل
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label>رقم الجوال</Label>
            <Input
              {...register("mobile_number")}
              placeholder="05xxxxxxxx"
            />
          </div>

          <div className="space-y-2">
            <Label>رقم الموظف</Label>
            <Input
              {...register("job_number")}
              placeholder="رقم الموظف"
            />
          </div>

          <div className="space-y-2">
            <Label>المسمى الوظيفي</Label>
            <Input
              {...register("job_title")}
              placeholder="المسمى الوظيفي"
            />
          </div>

          <div className="space-y-2">
            <Label>الموقع</Label>
            <Input {...register("location")} placeholder="الموقع" />
          </div>

          {!user && tenants && tenants.length > 0 && (
            <div className="space-y-2">
              <Label>المكتب *</Label>
              <Select
                value={selectedTenantId || ""}
                onValueChange={(value) => setValue("tenantId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر المكتب" />
                </SelectTrigger>
                <SelectContent>
                  {tenants.map((tenant) => (
                    <SelectItem key={tenant._id} value={tenant._id}>
                      {tenant.name} ({tenant.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                اختر المكتب الذي سينتمي إليه المستخدم
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label>الصلاحية *</Label>
            <Select
              value={selectedRole || "employee"}
              onValueChange={(value) => setValue("role", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الصلاحية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">مدير النظام</SelectItem>
                <SelectItem value="owner">مالك</SelectItem>
                <SelectItem value="manager">مدير</SelectItem>
                <SelectItem value="operations">عمليات</SelectItem>
                <SelectItem value="finance">مالية</SelectItem>
                <SelectItem value="maintenance">صيانة</SelectItem>
                <SelectItem value="employee">موظف</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(selectedRole === "manager" || selectedRole === "branch_manager") && (
            <div className="space-y-2">
              <Label>الفرع</Label>
              <Select
                value={selectedBranchId || ""}
                onValueChange={(value) => setValue("branchId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الفرع" />
                </SelectTrigger>
                <SelectContent>
                  {branches.length === 0 ? (
                    <SelectItem value="no-branches" disabled>
                      لا توجد فروع متاحة
                    </SelectItem>
                  ) : (
                    branches.map((branch) => (
                      <SelectItem key={branch._id} value={branch._id}>
                        {branch.name} {branch.city ? `- ${branch.city}` : ""}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>الحالة *</Label>
            <Select
              value={selectedStatus ? "active" : "inactive"}
              onValueChange={(value) =>
                setValue("isActive", value === "active")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="inactive">غير نشط</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? "جاري الحفظ..."
                : user
                ? "حفظ التعديلات"
                : "إضافة المستخدم"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
