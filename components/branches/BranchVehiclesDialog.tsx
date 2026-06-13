import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Branch, mockVehicles } from '@/data/mockData';
import { Car } from 'lucide-react';

interface BranchVehiclesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branch: Branch | null;
}

const statusColors = {
  available: 'bg-green-500/10 text-green-700 dark:text-green-400',
  rented: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  maintenance: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400',
  cleaning: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
  damaged: 'bg-red-500/10 text-red-700 dark:text-red-400',
};

const statusLabels = {
  available: 'متاحة',
  rented: 'مؤجرة',
  maintenance: 'صيانة',
  cleaning: 'تنظيف',
  damaged: 'معطلة',
};

export const BranchVehiclesDialog = ({ open, onOpenChange, branch }: BranchVehiclesDialogProps) => {
  if (!branch) return null;

  const branchVehicles = mockVehicles.filter(v => v.branchId === branch.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>سيارات {branch.name}</DialogTitle>
        </DialogHeader>

        {branchVehicles.length === 0 ? (
          <div className="text-center py-12">
            <Car className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">لا توجد سيارات في هذا الفرع حالياً</p>
          </div>
        ) : (
          <div className="space-y-3">
            {branchVehicles.map((vehicle) => (
              <div key={vehicle.id} className="p-4 border rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">
                        {vehicle.brand} {vehicle.model}
                      </h3>
                      <Badge className={statusColors[vehicle.status]}>
                        {statusLabels[vehicle.status]}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div>
                        <span>رقم اللوحة:</span>
                        <span className="font-mono mr-2">{vehicle.plateNumber}</span>
                      </div>
                      <div>
                        <span>السنة:</span>
                        <span className="mr-2">{vehicle.year}</span>
                      </div>
                      <div>
                        <span>الفئة:</span>
                        <span className="mr-2">{vehicle.category}</span>
                      </div>
                      <div>
                        <span>العداد:</span>
                        <span className="mr-2">{vehicle.mileage.toLocaleString()} كم</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-muted-foreground">السعر اليومي</p>
                    <p className="text-lg font-bold">{vehicle.dailyRate} ريال</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 border-t">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">إجمالي السيارات:</span>
              <span className="font-bold mr-2">{branchVehicles.length}</span>
            </div>
            <div>
              <span className="text-muted-foreground">متاحة:</span>
              <span className="font-bold mr-2 text-green-600">
                {branchVehicles.filter(v => v.status === 'available').length}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
