"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Wrench,
  AlertCircle,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { MaintenanceDialog } from "@/components/maintenance/MaintenanceDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  createMaintenance,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
} from "@/actions/maintenance-actions";

const typeColors = {
  routine: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  repair: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  emergency: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const typeLabels = {
  routine: "دورية",
  repair: "إصلاح",
  emergency: "طارئة",
};

interface MaintenanceRecord {
  _id: string;
  vehicleId: any;
  type: string;
  description?: string;
  cost: number;
  date: Date | string;
  nextServiceDate?: Date | string;
}

interface MaintenanceClientProps {
  records: MaintenanceRecord[];
  stats: {
    total: number;
    routine: number;
    repair: number;
    emergency: number;
    totalCost: number;
  };
  vehiclesNeedingMaintenance: {
    overdue: any[];
    upcoming: any[];
  };
  vehicles: Array<{
    _id: string;
    brand: string;
    model: string;
    plateNumber: string;
  }>;
}

export function MaintenanceClient({
  records: initialRecords,
  stats,
  vehiclesNeedingMaintenance,
  vehicles,
}: MaintenanceClientProps) {
  const [records, setRecords] = useState<MaintenanceRecord[]>(initialRecords);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<MaintenanceRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showOverdueVehicles, setShowOverdueVehicles] = useState(false);
  const [showUpcomingVehicles, setShowUpcomingVehicles] = useState(false);

  const handleSave = async (recordData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any };
      if (selectedRecord) {
        result = await updateMaintenanceRecord(selectedRecord._id, recordData);
        if (result.success && result.data) {
          // Update the record in state
          setRecords((prev) =>
            prev.map((r) =>
              r._id === selectedRecord._id
                ? JSON.parse(JSON.stringify(result.data))
                : r
            )
          );
        }
      } else {
        result = await createMaintenance(recordData);
        if (result.success && result.data) {
          // Add new record to state
          setRecords((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedRecord(null);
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
    if (!selectedRecord) return;

    try {
      const result = await deleteMaintenanceRecord(selectedRecord._id);
      if (result.success) {
        // Remove record from state
        setRecords((prev) => prev.filter((r) => r._id !== selectedRecord._id));
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedRecord(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const getVehicleName = (vehicle: any) => {
    if (!vehicle) return "غير محدد";
    if (typeof vehicle === "object") {
      return `${vehicle.brand || ""} ${vehicle.model || ""}`.trim();
    }
    return vehicle;
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة الصيانة</h1>
            <p className="text-muted-foreground">
              متابعة صيانة السيارات والإصلاحات
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedRecord(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة سجل صيانة
          </Button>
        </div>

        {/* Alerts */}
        {(vehiclesNeedingMaintenance.overdue.length > 0 ||
          vehiclesNeedingMaintenance.upcoming.length > 0) && (
          <div className="space-y-2">
            {vehiclesNeedingMaintenance.overdue.length > 0 && (
              <Card className="border-red-200 bg-red-50 dark:bg-red-900/10">
                <Collapsible
                  open={showOverdueVehicles}
                  onOpenChange={setShowOverdueVehicles}
                >
                  <CollapsibleTrigger asChild>
                    <CardContent className="pt-4 pb-4 cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <AlertCircle className="h-5 w-5 text-red-600" />
                          <div>
                            <h3 className="font-semibold text-red-900 dark:text-red-100">
                              {vehiclesNeedingMaintenance.overdue.length} سيارة
                              متأخرة عن موعد الصيانة
                            </h3>
                            <p className="text-sm text-red-700 dark:text-red-300">
                              انقر لعرض التفاصيل
                            </p>
                          </div>
                        </div>
                        {showOverdueVehicles ? (
                          <ChevronUp className="h-5 w-5 text-red-600" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-2 border-t border-red-200 pt-3">
                        {vehiclesNeedingMaintenance.overdue.map(
                          (vehicle: any, index: number) => (
                            <div
                              key={vehicle._id || index}
                              className="flex items-center justify-between p-3 bg-white dark:bg-red-950/20 rounded-md border border-red-200"
                            >
                              <div>
                                <p className="font-medium text-red-900 dark:text-red-100">
                                  {vehicle.brand} {vehicle.model}
                                </p>
                                <p className="text-sm text-red-700 dark:text-red-300">
                                  لوحة: {vehicle.plateNumber}
                                </p>
                                {vehicle.nextMaintenanceDate && (
                                  <p className="text-xs text-red-600 dark:text-red-400">
                                    موعد الصيانة كان:{" "}
                                    {new Date(
                                      vehicle.nextMaintenanceDate
                                    ).toLocaleDateString("en-US")}
                                  </p>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
                                onClick={() => {
                                  setSelectedRecord({
                                    _id: "",
                                    vehicleId: vehicle._id,
                                    type: "routine",
                                    cost: 0,
                                    date: new Date(),
                                  } as MaintenanceRecord);
                                  setDialogOpen(true);
                                }}
                              >
                                <Wrench className="h-4 w-4 ml-1" />
                                جدولة صيانة
                              </Button>
                            </div>
                          )
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            )}
            {vehiclesNeedingMaintenance.upcoming.length > 0 && (
              <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10">
                <Collapsible
                  open={showUpcomingVehicles}
                  onOpenChange={setShowUpcomingVehicles}
                >
                  <CollapsibleTrigger asChild>
                    <CardContent className="pt-4 pb-4 cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-900/20 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Wrench className="h-5 w-5 text-yellow-600" />
                          <div>
                            <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">
                              {vehiclesNeedingMaintenance.upcoming.length} سيارة
                              تحتاج صيانة قريباً
                            </h3>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">
                              انقر لعرض التفاصيل
                            </p>
                          </div>
                        </div>
                        {showUpcomingVehicles ? (
                          <ChevronUp className="h-5 w-5 text-yellow-600" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-yellow-600" />
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-2 border-t border-yellow-200 pt-3">
                        {vehiclesNeedingMaintenance.upcoming.map(
                          (vehicle: any, index: number) => (
                            <div
                              key={vehicle._id || index}
                              className="flex items-center justify-between p-3 bg-white dark:bg-yellow-950/20 rounded-md border border-yellow-200"
                            >
                              <div>
                                <p className="font-medium text-yellow-900 dark:text-yellow-100">
                                  {vehicle.brand} {vehicle.model}
                                </p>
                                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                  لوحة: {vehicle.plateNumber}
                                </p>
                                {vehicle.nextMaintenanceDate && (
                                  <p className="text-xs text-yellow-600 dark:text-yellow-400">
                                    موعد الصيانة:{" "}
                                    {new Date(
                                      vehicle.nextMaintenanceDate
                                    ).toLocaleDateString("en-US")}
                                  </p>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-white"
                                onClick={() => {
                                  setSelectedRecord({
                                    _id: "",
                                    vehicleId: vehicle._id,
                                    type: "routine",
                                    cost: 0,
                                    date: new Date(),
                                  } as MaintenanceRecord);
                                  setDialogOpen(true);
                                }}
                              >
                                <Wrench className="h-4 w-4 ml-1" />
                                جدولة صيانة
                              </Button>
                            </div>
                          )
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي السجلات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                دورية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.routine}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إصلاح
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.repair}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                طارئة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.emergency}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي التكلفة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalCost.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Maintenance Records Table */}
        <Card>
          <CardHeader>
            <CardTitle>سجلات الصيانة</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>السيارة</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>الوصف</TableHead>
                  <TableHead>التكلفة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الصيانة القادمة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>{getVehicleName(record.vehicleId)}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          typeColors[record.type as keyof typeof typeColors] ||
                          typeColors.routine
                        }
                      >
                        {typeLabels[record.type as keyof typeof typeLabels]}
                      </Badge>
                    </TableCell>
                    <TableCell>{record.description || "-"}</TableCell>
                    <TableCell className="font-bold">
                      {record.cost.toLocaleString()} ريال
                    </TableCell>
                    <TableCell>
                      {new Date(record.date).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell>
                      {record.nextServiceDate
                        ? new Date(record.nextServiceDate).toLocaleDateString(
                            "en-US"
                          )
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedRecord(record);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedRecord(record);
                            setDeleteOpen(true);
                          }}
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

      <MaintenanceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        record={selectedRecord as any}
        onSave={handleSave}
        vehicles={vehicles}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف سجل الصيانة"
        description="هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
