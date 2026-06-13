import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { Textarea } from '@/components/ui/textarea';
import { MaintenanceRecord } from '@/data/mockData';
import { toast } from 'sonner';

interface MaintenanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: MaintenanceRecord | null;
  onSave: (record: Partial<MaintenanceRecord>) => void;
  vehicles: Array<{
    _id: string;
    brand: string;
    model: string;
    plateNumber: string;
  }>;
  isLoading?: boolean;
}

const getDefaultFormData = (): Partial<MaintenanceRecord> => ({
  vehicleId: '',
  type: 'routine',
  description: '',
  cost: 0,
  date: new Date().toISOString().split('T')[0],
  workshop: '',
  nextServiceDate: '',
});

// Helper function to extract ID from object or string
const extractId = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    return value._id?.toString() || value.toString() || '';
  }
  return '';
};

// Helper function to format date for input field (YYYY-MM-DD)
const formatDateForInput = (date: Date | string | undefined): string => {
  if (!date) return new Date().toISOString().split('T')[0];
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
  return d.toISOString().split('T')[0];
};

export const MaintenanceDialog = ({ open, onOpenChange, record, onSave, vehicles, isLoading = false }: MaintenanceDialogProps) => {
  const [formData, setFormData] = useState<Partial<MaintenanceRecord>>(getDefaultFormData());

  // Update form data when record prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (record) {
        const vehicleIdValue = extractId(record.vehicleId);
        const dateValue = formatDateForInput(record.date);
        const nextServiceDateValue = formatDateForInput((record as any).nextServiceDate);
        
        const recordData = {
          vehicleId: vehicleIdValue || '',
          type: record.type || 'routine',
          description: record.description || '',
          cost: record.cost || 0,
          date: dateValue,
          workshop: record.workshop || '',
          nextServiceDate: nextServiceDateValue,
        };
        setFormData(recordData);
      } else {
        setFormData(getDefaultFormData());
      }
    }
  }, [record, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{record ? 'تعديل سجل الصيانة' : 'تسجيل صيانة جديدة'}</DialogTitle>
          <DialogDescription>
            {record ? 'تحديث بيانات الصيانة' : 'أدخل بيانات عملية الصيانة'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vehicle">السيارة *</Label>
            <Select
              value={formData.vehicleId}
              onValueChange={(value) => setFormData({ ...formData, vehicleId: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر السيارة" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.length === 0 ? (
                  <SelectItem value="" disabled>
                    لا توجد سيارات متاحة
                  </SelectItem>
                ) : (
                  vehicles.map((vehicle) => (
                    <SelectItem key={vehicle._id} value={vehicle._id}>
                      {vehicle.brand} {vehicle.model} - {vehicle.plateNumber}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">نوع الصيانة *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: any) => setFormData({ ...formData, type: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">دورية</SelectItem>
                  <SelectItem value="repair">إصلاح</SelectItem>
                  <SelectItem value="emergency">طارئة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">التاريخ *</Label>
              <DatePicker
                value={formData.date}
                onStringChange={(dateString) => setFormData({ ...formData, date: dateString })}
                placeholder="اختر التاريخ"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">وصف الصيانة *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workshop">الورشة *</Label>
              <Input
                id="workshop"
                value={formData.workshop}
                onChange={(e) => setFormData({ ...formData, workshop: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost">التكلفة (ريال) *</Label>
              <Input
                id="cost"
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nextService">موعد الصيانة القادمة</Label>
            <DatePicker
              value={formData.nextServiceDate}
              onStringChange={(dateString) => setFormData({ ...formData, nextServiceDate: dateString })}
              placeholder="اختر موعد الصيانة القادمة"
            />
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
              {isLoading ? 'جاري الحفظ...' : record ? 'حفظ التعديلات' : 'تسجيل الصيانة'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
