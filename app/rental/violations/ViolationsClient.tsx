"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  AlertTriangle,
  Pencil,
  Trash2,
  Download,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createViolation,
  updateViolation,
  deleteViolation,
  updateViolationStatus,
} from "@/actions/violation-actions";
import { ViolationDialog } from "@/components/violations/ViolationDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import {
  exportViolationsToPDF,
  exportSingleViolationToPDF,
} from "@/lib/pdf-utils";

const typeLabels = {
  traffic: "مرورية",
  parking: "مواقف",
  accident: "حادث",
  other: "أخرى",
};

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  paid: "bg-green-500/10 text-green-700 dark:text-green-400",
  disputed: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const statusLabels = {
  pending: "معلق",
  paid: "مدفوع",
  disputed: "متنازع عليه",
};

interface Violation {
  _id: string;
  vehicleId: any;
  customerId: any;
  bookingId?: any;
  type: string;
  description?: string;
  fine: number;
  date: Date | string;
  status: string;
  violationNumber?: string;
}

interface ViolationsClientProps {
  violations: Violation[];
  stats: {
    total: number;
    pending: number;
    paid: number;
    disputed: number;
    totalFines: number;
    paidFines: number;
    pendingFines: number;
  };
  tenantInfo?: {
    name: string;
    phone: string;
    commercial_number: string;
  };
}

export function ViolationsClient({
  violations: initialViolations,
  stats,
  tenantInfo,
}: ViolationsClientProps) {
  const [violations, setViolations] = useState<Violation[]>(initialViolations);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  const getVehicleName = (vehicle: any) => {
    if (!vehicle) return "";
    if (typeof vehicle === "object") {
      return `${vehicle.brand || ""} ${vehicle.model || ""}`.trim();
    }
    return vehicle;
  };

  const getVehiclePlateNumber = (vehicle: any) => {
    if (!vehicle) return "-";
    if (typeof vehicle === "object") {
      return vehicle.plateNumber || "-";
    }
    return "-";
  };

  const getVehicleColor = (vehicle: any) => {
    if (!vehicle) return "-";
    if (typeof vehicle === "object") {
      return vehicle.color || "-";
    }
    return "-";
  };

  const getVehicleType = (vehicle: any) => {
    if (!vehicle) return "-";
    if (typeof vehicle === "object") {
      return vehicle.category || "-";
    }
    return "-";
  };

  const getCustomerName = (customer: any) => {
    if (!customer) return "-";
    if (typeof customer === "object") {
      return customer.name || "-";
    }
    return customer || "-";
  };

  const getCustomerLicenseNumber = (customer: any) => {
    if (!customer) return "-";
    if (typeof customer === "object") {
      return customer.licenseNumber || "-";
    }
    return "-";
  };

  const filteredViolations = violations.filter((violation) => {
    const vehicleName = getVehicleName(violation.vehicleId);
    const customerName = getCustomerName(violation.customerId);
    return (
      vehicleName.includes(searchTerm) ||
      customerName.includes(searchTerm) ||
      violation.violationNumber?.includes(searchTerm) ||
      violation.description?.includes(searchTerm)
    );
  });

  const handleSave = async (violationData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any };
      if (selectedViolation) {
        result = await updateViolation(selectedViolation._id, violationData);
        if (result.success && result.data) {
          // Update the violation in state
          setViolations((prev) =>
            prev.map((v) =>
              v._id === selectedViolation._id
                ? JSON.parse(JSON.stringify(result!.data))
                : v
            )
          );
        }
      } else {
        result = await createViolation(violationData);
        if (result.success && result.data) {
          // Add new violation to state
          setViolations((prev) => [
            JSON.parse(JSON.stringify(result!.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedViolation(null);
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
    if (!selectedViolation) return;

    try {
      const result = await deleteViolation(selectedViolation._id);
      if (result.success) {
        // Remove violation from state
        setViolations((prev) =>
          prev.filter((v) => v._id !== selectedViolation._id)
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedViolation(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const result = await updateViolationStatus(
        id,
        status as "pending" | "paid" | "disputed"
      );
      if (result.success && result.data) {
        // Update the violation in state
        setViolations((prev) =>
          prev.map((v) =>
            v._id === id ? JSON.parse(JSON.stringify(result.data)) : v
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء تحديث الحالة");
    }
  };

  const handleExportPDF = async () => {
    try {
      await exportViolationsToPDF({
        violations: filteredViolations,
        getCustomerName,
        getCustomerLicenseNumber,
        getVehicleType,
        getVehiclePlateNumber,
        getVehicleColor,
        tenantName: tenantInfo?.name,
        tenantPhone: tenantInfo?.phone,
        tenantCommercialNumber: tenantInfo?.commercial_number,
      });
      toast.success("تم تصدير الملف بنجاح");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("حدث خطأ أثناء تصدير الملف");
    }
  };

  const handleExportSingleViolation = async (violation: Violation) => {
    try {
      await exportSingleViolationToPDF({
        violations: [], // Not used for single export
        violation,
        getCustomerName,
        getCustomerLicenseNumber,
        getVehicleType,
        getVehiclePlateNumber,
        getVehicleColor,
        tenantName: tenantInfo?.name,
        tenantPhone: tenantInfo?.phone,
        tenantCommercialNumber: tenantInfo?.commercial_number,
      });
      toast.success("تم تصدير المخالفة بنجاح");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("حدث خطأ أثناء تصدير المخالفة");
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة المخالفات</h1>
            <p className="text-muted-foreground">
              متابعة المخالفات المرورية والحوادث
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportPDF}>
              <Download className="ml-2 h-4 w-4" />
              تصدير PDF
            </Button>
            <Button
              onClick={() => {
                setSelectedViolation(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="ml-2 h-4 w-4" />
              إضافة مخالفة
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي المخالفات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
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
                {stats.pending}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                مدفوعة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.paid}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                متنازع عليها
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.disputed}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الغرامات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalFines.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Violations Table */}
        <Card>
          <CardHeader>
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="بحث عن مخالفة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>رقم رخصة القيادة</TableHead>
                  <TableHead>نوع المركبة</TableHead>
                  <TableHead>رقم اللوحة</TableHead>
                  <TableHead>لون المركبة</TableHead>
                  <TableHead>رقم المخالفة</TableHead>
                  <TableHead>تاريخ المخالفة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredViolations.map((violation) => (
                  <TableRow key={violation._id}>
                    <TableCell>
                      {getCustomerName(violation.customerId)}
                    </TableCell>
                    <TableCell className="font-mono">
                      {getCustomerLicenseNumber(violation.customerId)}
                    </TableCell>
                    <TableCell>{getVehicleType(violation.vehicleId)}</TableCell>
                    <TableCell className="font-mono">
                      {getVehiclePlateNumber(violation.vehicleId)}
                    </TableCell>
                    <TableCell>
                      {getVehicleColor(violation.vehicleId)}
                    </TableCell>
                    <TableCell className="font-mono">
                      {violation.violationNumber || "-"}
                    </TableCell>
                    <TableCell>
                      {new Date(violation.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleExportSingleViolation(violation)}
                          title="تصدير PDF"
                        >
                          <Download className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedViolation(violation);
                            setDialogOpen(true);
                          }}
                          title="تعديل"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedViolation(violation);
                            setDeleteOpen(true);
                          }}
                          title="حذف"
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
      </div>

      <ViolationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        violation={selectedViolation as any}
        onSave={handleSave}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف المخالفة"
        description="هل أنت متأكد من حذف هذه المخالفة؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
