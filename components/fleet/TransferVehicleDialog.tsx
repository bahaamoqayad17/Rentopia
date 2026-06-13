import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Vehicle } from '@/data/mockData';
import { toast } from 'sonner';

interface TransferVehicleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle: Vehicle | null;
  onTransfer: (vehicleId: string, toBranchId: string, notes: string) => void;
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
    address?: string;
  }>;
}

// Helper function to extract ID from object or string
const extractId = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    return value._id?.toString() || value.toString() || '';
  }
  return '';
};

export const TransferVehicleDialog = ({ open, onOpenChange, vehicle, onTransfer, branches }: TransferVehicleDialogProps) => {
  const [toBranchId, setToBranchId] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle || !toBranchId) return;

    const vehicleId = extractId((vehicle as any)._id || vehicle.id);
    onTransfer(vehicleId, toBranchId, notes);
    toast.success('تم نقل السيارة بنجاح');
    onOpenChange(false);
    setToBranchId('');
    setNotes('');
  };

  const vehicleBranchId = extractId((vehicle as any)?.branchId);
  const currentBranch = branches.find(b => b._id === vehicleBranchId);
  const availableBranches = branches.filter(b => b._id !== vehicleBranchId);

  if (!vehicle) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>نقل السيارة بين الفروع</DialogTitle>
          <DialogDescription>
            نقل {vehicle.brand} {vehicle.model} - {vehicle.plateNumber}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>الفرع الحالي</Label>
            <div className="p-3 bg-muted rounded-lg">
              <p className="font-medium">{currentBranch?.name}</p>
              <p className="text-sm text-muted-foreground">{currentBranch?.city}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="toBranch">النقل إلى *</Label>
            <Select value={toBranchId} onValueChange={setToBranchId} required>
              <SelectTrigger>
                <SelectValue placeholder="اختر الفرع" />
              </SelectTrigger>
              <SelectContent>
                {availableBranches.length === 0 ? (
                  <SelectItem value="" disabled>
                    لا توجد فروع متاحة
                  </SelectItem>
                ) : (
                  availableBranches.map((branch) => (
                    <SelectItem key={branch._id} value={branch._id}>
                      {branch.name} {branch.city ? `- ${branch.city}` : ''}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="سبب النقل أو أي ملاحظات أخرى..."
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
            <Button type="submit" disabled={!toBranchId}>
              تأكيد النقل
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
