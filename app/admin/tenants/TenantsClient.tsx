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
  Building2,
  Plus,
  Edit,
  Trash2,
  RotateCcw,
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
import { TenantDialog } from "@/components/superadmin/TenantDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import {
  createTenant,
  updateTenant,
  deleteTenant,
  updateTenantStatus,
  restoreTenant,
} from "@/actions/tenant-actions";

const statusColors = {
  active: "bg-green-500/10 text-green-700 dark:text-green-400",
  suspended: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const statusLabels = {
  active: "نشط",
  suspended: "معلق",
  cancelled: "ملغي",
};

interface Tenant {
  _id: string;
  name: string;
  email: string;
  commercial_number: string;
  subscription_status: string;
  isActive?: boolean;
  currentUsers?: number;
  currentVehicles?: number;
  totalBookings?: number;
}

interface TenantsClientProps {
  tenants: Tenant[];
}

export function TenantsClient({ tenants: initialTenants }: TenantsClientProps) {
  const [tenants, setTenants] = useState<Tenant[]>(initialTenants);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (tenantData: any) => {
    setIsLoading(true);
    try {
      let result;
      if (selectedTenant) {
        result = await updateTenant(selectedTenant._id, tenantData);
        if (result.success && result.data) {
          // Update the tenant in state
          setTenants((prev) =>
            prev.map((t) =>
              t._id === selectedTenant._id
                ? JSON.parse(JSON.stringify(result.data))
                : t
            )
          );
        }
      } else {
        result = await createTenant(tenantData);
        if (result.success && result.data) {
          // Add new tenant to state
          setTenants((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedTenant(null);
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
    if (!selectedTenant) return;

    try {
      const result = await deleteTenant(selectedTenant._id);
      if (result.success) {
        // Update tenant status in state
        setTenants((prev) =>
          prev.map((t) =>
            t._id === selectedTenant._id ? { ...t, isActive: false } : t
          )
        );
        toast.success(result.message);
        setDeleteDialogOpen(false);
        setSelectedTenant(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (tenantId: string) => {
    try {
      const result = await restoreTenant(tenantId);
      if (result.success && result.data) {
        // Update the tenant in state
        setTenants((prev) =>
          prev.map((t) =>
            t._id === tenantId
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

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة المكاتب</h1>
            <p className="text-muted-foreground">
              إدارة جميع مكاتب التأجير المسجلة
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedTenant(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة مكتب جديد
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>قائمة المكاتب</CardTitle>
            <CardDescription>
              جميع المكاتب المسجلة في النظام
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اسم المكتب</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>الرقم التجاري</TableHead>
                  <TableHead>المستخدمين</TableHead>
                  <TableHead>السيارات</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => (
                  <TableRow key={tenant._id}>
                    <TableCell className="font-medium">{tenant.name}</TableCell>
                    <TableCell>{tenant.email}</TableCell>
                    <TableCell className="font-mono">
                      {tenant.commercial_number}
                    </TableCell>
                    <TableCell>{tenant.currentUsers || 0}</TableCell>
                    <TableCell>{tenant.currentVehicles || 0}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          statusColors[
                            tenant.subscription_status as keyof typeof statusColors
                          ] || statusColors.active
                        }
                      >
                        {
                          statusLabels[
                            tenant.subscription_status as keyof typeof statusLabels
                          ]
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedTenant(tenant);
                            setDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {tenant.isActive === false ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRestore(tenant._id)}
                            title="استعادة المكتب"
                          >
                            <RotateCcw className="h-4 w-4 text-green-600" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedTenant(tenant);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <TenantDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        tenant={selectedTenant as any}
        onSave={handleSave}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="حذف المكتب"
        description="هل أنت متأكد من حذف هذا المكتب؟ سيتم حذف جميع البيانات المرتبطة به."
      />
    </>
  );
}

