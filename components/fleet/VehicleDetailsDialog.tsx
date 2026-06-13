import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Vehicle } from "@/data/mockData";
import {
  Car,
  Calendar,
  Fuel,
  Gauge,
  Palette,
  FileText,
  Share2,
  DollarSign,
} from "lucide-react";

interface VehicleDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Vehicle | null;
  onEdit: () => void;
}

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

export const VehicleDetailsDialog = ({
  open,
  onOpenChange,
  vehicle,
  onEdit,
}: VehicleDetailsDialogProps) => {
  if (!vehicle) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {vehicle.brand} {vehicle.model}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Badge className={statusColors[vehicle.status]}>
              {statusLabels[vehicle.status]}
            </Badge>
            {vehicle.availableForSharing && (
              <Badge variant="outline" className="gap-1">
                <Share2 className="h-3 w-3" />
                متاحة للمشاركة
              </Badge>
            )}
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Car className="h-4 w-4" />
                <span>رقم اللوحة</span>
              </div>
              <p className="font-mono font-semibold">{vehicle.plateNumber}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>رقم الهيكل</span>
              </div>
              <p className="font-mono">{vehicle.vin}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>سنة الصنع</span>
              </div>
              <p className="font-semibold">{vehicle.year}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Palette className="h-4 w-4" />
                <span>اللون</span>
              </div>
              <p className="font-semibold">{vehicle.color}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Gauge className="h-4 w-4" />
                <span>العداد</span>
              </div>
              <p className="font-semibold">
                {vehicle.mileage.toLocaleString()} كم
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Fuel className="h-4 w-4" />
                <span>مستوى الوقود</span>
              </div>
              <p className="font-semibold">{vehicle.fuelLevel}%</p>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-3">السعر والقيمة</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <p className="text-sm text-muted-foreground">سعر الشراء</p>
                </div>
                <p className="text-xl font-bold text-primary">
                  {vehicle.purchasePrice.toLocaleString()} ريال
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">الفئة</p>
                <p className="text-xl font-bold">{vehicle.category}</p>
              </div>
            </div>

            <h4 className="font-semibold mb-2 text-sm">أسعار الإيجار</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">يومي</p>
                <p className="text-lg font-bold">{vehicle.dailyRate} ريال</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">أسبوعي</p>
                <p className="text-lg font-bold">{vehicle.weeklyRate} ريال</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">شهري</p>
                <p className="text-lg font-bold">{vehicle.monthlyRate} ريال</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-3">الصيانة</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">آخر صيانة</p>
                <p className="font-semibold">
                  {vehicle.lastMaintenanceDate
                    ? new Date(vehicle.lastMaintenanceDate).toLocaleDateString(
                        "en-US"
                      )
                    : "لا يوجد"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">الصيانة القادمة</p>
                <p className="font-semibold">
                  {vehicle.nextMaintenanceDate
                    ? new Date(vehicle.nextMaintenanceDate).toLocaleDateString(
                        "en-US"
                      )
                    : "لا يوجد"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={onEdit} className="flex-1">
              تعديل البيانات
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              إغلاق
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
