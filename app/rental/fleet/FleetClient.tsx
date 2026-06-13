"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ArrowRightLeft,
  BarChart3,
  RotateCcw,
} from "lucide-react";
import { VehicleDialog } from "@/components/fleet/VehicleDialog";
import { VehicleDetailsDialog } from "@/components/fleet/VehicleDetailsDialog";
import { VehicleAnalyticsDialog } from "@/components/fleet/VehicleAnalyticsDialog";
import { TransferVehicleDialog } from "@/components/fleet/TransferVehicleDialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createVehicle,
  updateVehicle,
  deleteVehicle,
  transferVehicle,
  restoreVehicle,
} from "@/actions/vehicle-actions";

const statusColors = {
  available: "bg-green-500/10 text-green-700 dark:text-green-400",
  rented: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  maintenance: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  cleaning: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  damaged: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const statusLabels = {
  available: "متاحة",
  rented: "مؤجرة",
  maintenance: "صيانة",
  cleaning: "تنظيف",
  damaged: "معطلة",
};

interface Vehicle {
  _id: string;
  brand: string;
  model: string;
  plateNumber: string;
  category: string;
  status: string;
  mileage: number;
  dailyRate: number;
  year?: number;
  color?: string;
}

interface VehicleBrand {
  Make: string;
  Models: string[];
}

interface FleetClientProps {
  vehicles: Vehicle[];
  stats: {
    total: number;
    available: number;
    rented: number;
    maintenance: number;
  };
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
    address?: string;
  }>;
  brands: VehicleBrand[];
}

export function FleetClient({
  vehicles: initialVehicles,
  stats,
  branches,
  brands,
}: FleetClientProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("active");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Separate vehicles into active and archived
  const activeVehicles = vehicles.filter(
    (vehicle) => vehicle.status !== "damaged"
  );
  const archivedVehicles = vehicles.filter(
    (vehicle) => vehicle.status === "damaged"
  );

  // Filter based on current tab
  const vehiclesToFilter =
    activeTab === "active" ? activeVehicles : archivedVehicles;

  const filteredVehicles = vehiclesToFilter.filter((vehicle) => {
    const matchesSearch =
      vehicle.brand.includes(searchTerm) ||
      vehicle.model.includes(searchTerm) ||
      vehicle.plateNumber.includes(searchTerm);

    const matchesStatus =
      statusFilter === "all" || vehicle.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleSave = async (vehicleData: any) => {
    setIsLoading(true);
    try {
      // Extract imageFiles from vehicleData
      const imageFiles = vehicleData.imageFiles || [];
      const { imageFiles: _, ...dataWithoutFiles } = vehicleData;

      let result: { success: boolean; message: string; data?: any } = {
        success: false,
        message: "",
      };

      if (selectedVehicle) {
        // For updates, pass files separately
        result = await updateVehicle(selectedVehicle._id, {
          ...dataWithoutFiles,
          imageFiles,
        });
        if (result.success && result.data) {
          // Update the vehicle in state
          setVehicles((prev) =>
            prev.map((v) =>
              v._id === selectedVehicle._id
                ? JSON.parse(JSON.stringify(result.data))
                : v
            )
          );
        }
      } else {
        // For creation, pass files separately
        result = await createVehicle({
          ...dataWithoutFiles,
          imageFiles,
        });

        if (result.success && result.data) {
          // Add new vehicle to state
          setVehicles((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedVehicle(null);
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

  const handleTransfer = async (
    vehicleId: string,
    toBranchId: string,
    notes: string
  ) => {
    try {
      const result = await transferVehicle(vehicleId, toBranchId, notes);
      if (result.success && result.data) {
        // Update the vehicle in state
        setVehicles((prev) =>
          prev.map((v) =>
            v._id === vehicleId ? JSON.parse(JSON.stringify(result.data)) : v
          )
        );
        toast.success(result.message);
        setTransferOpen(false);
        setSelectedVehicle(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء النقل");
    }
  };

  const handleDelete = async () => {
    if (!selectedVehicle) return;

    try {
      const result = await deleteVehicle(selectedVehicle._id);
      if (result.success) {
        // update vehicle from state
        setVehicles((prev) =>
          prev.map((v) =>
            v._id === selectedVehicle._id ? { ...v, status: "damaged" } : v
          )
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedVehicle(null);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (vehicleId: string) => {
    try {
      const result = await restoreVehicle(vehicleId);
      if (result.success && result.data) {
        // Update the vehicle in state
        setVehicles((prev) =>
          prev.map((v) =>
            v._id === vehicleId ? JSON.parse(JSON.stringify(result.data)) : v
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
            <h1 className="text-3xl font-bold">إدارة الأسطول</h1>
            <p className="text-muted-foreground">إدارة ومتابعة جميع السيارات</p>
          </div>
          <Button
            onClick={() => {
              setSelectedVehicle(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة سيارة جديدة
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي السيارات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                متاحة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.available}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                مؤجرة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.rented}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                صيانة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.maintenance}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                مؤرشفة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">
                {archivedVehicles.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Active / Archived */}
        <Tabs value={activeTab} onValueChange={setActiveTab} dir="rtl">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="active">
              السيارات النشطة ({activeVehicles.length})
            </TabsTrigger>
            <TabsTrigger value="archived">
              المؤرشفة ({archivedVehicles.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="بحث عن سيارة..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="تصفية حسب الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الحالات</SelectItem>
                      {activeTab === "active" ? (
                        <>
                          <SelectItem value="available">متاحة</SelectItem>
                          <SelectItem value="rented">مؤجرة</SelectItem>
                          <SelectItem value="maintenance">صيانة</SelectItem>
                          <SelectItem value="cleaning">تنظيف</SelectItem>
                        </>
                      ) : (
                        <SelectItem value="damaged">معطلة</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>السيارة</TableHead>
                      <TableHead>رقم اللوحة</TableHead>
                      <TableHead>الفئة</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>العداد</TableHead>
                      <TableHead>السعر اليومي</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVehicles.map((vehicle) => (
                      <TableRow key={vehicle._id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {vehicle.brand} {vehicle.model}
                            </div>
                            {vehicle.year && vehicle.color && (
                              <div className="text-sm text-muted-foreground">
                                {vehicle.year} - {vehicle.color}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">
                          {vehicle.plateNumber}
                        </TableCell>
                        <TableCell>{vehicle.category}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              statusColors[
                                vehicle.status as keyof typeof statusColors
                              ]
                            }
                          >
                            {
                              statusLabels[
                                vehicle.status as keyof typeof statusLabels
                              ]
                            }
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {vehicle.mileage.toLocaleString()} كم
                        </TableCell>
                        <TableCell>{vehicle.dailyRate} ريال</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedVehicle(vehicle);
                                setDetailsOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedVehicle(vehicle);
                                setAnalyticsOpen(true);
                              }}
                              title="تحليل الأداء"
                            >
                              <BarChart3 className="h-4 w-4 text-primary" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedVehicle(vehicle);
                                setDialogOpen(true);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            {vehicle.status === "damaged" ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRestore(vehicle._id)}
                                title="استعادة السيارة"
                              >
                                <RotateCcw className="h-4 w-4 text-green-600" />
                              </Button>
                            ) : (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedVehicle(vehicle);
                                    setTransferOpen(true);
                                  }}
                                >
                                  <ArrowRightLeft className="h-4 w-4 text-blue-600" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedVehicle(vehicle);
                                    setDeleteOpen(true);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredVehicles.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm || statusFilter !== "all"
                      ? "لا توجد نتائج تطابق البحث"
                      : "لا توجد سيارات نشطة"}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="archived" className="mt-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="بحث في المؤرشف..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>السيارة</TableHead>
                      <TableHead>رقم اللوحة</TableHead>
                      <TableHead>الفئة</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>العداد</TableHead>
                      <TableHead>السعر اليومي</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVehicles.map((vehicle) => (
                      <TableRow key={vehicle._id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {vehicle.brand} {vehicle.model}
                            </div>
                            {vehicle.year && vehicle.color && (
                              <div className="text-sm text-muted-foreground">
                                {vehicle.year} - {vehicle.color}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">
                          {vehicle.plateNumber}
                        </TableCell>
                        <TableCell>{vehicle.category}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              statusColors[
                                vehicle.status as keyof typeof statusColors
                              ]
                            }
                          >
                            {
                              statusLabels[
                                vehicle.status as keyof typeof statusLabels
                              ]
                            }
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {vehicle.mileage.toLocaleString()} كم
                        </TableCell>
                        <TableCell>{vehicle.dailyRate} ريال</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedVehicle(vehicle);
                                setDetailsOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRestore(vehicle._id)}
                              title="استعادة السيارة"
                            >
                              <RotateCcw className="h-4 w-4 text-green-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredVehicles.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm
                      ? "لا توجد نتائج تطابق البحث"
                      : "لا توجد سيارات مؤرشفة"}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <VehicleDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        vehicle={selectedVehicle as any}
        onSave={handleSave}
        branches={branches}
        brands={brands}
        isLoading={isLoading}
      />

      <VehicleDetailsDialog
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        vehicle={selectedVehicle as any}
        onEdit={() => {
          setDetailsOpen(false);
          setDialogOpen(true);
        }}
      />

      <VehicleAnalyticsDialog
        open={analyticsOpen}
        onOpenChange={setAnalyticsOpen}
        vehicle={selectedVehicle as any}
      />

      <TransferVehicleDialog
        open={transferOpen}
        onOpenChange={setTransferOpen}
        vehicle={selectedVehicle as any}
        onTransfer={handleTransfer}
        branches={branches}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف السيارة"
        description="هل أنت متأكد من حذف هذه السيارة؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
