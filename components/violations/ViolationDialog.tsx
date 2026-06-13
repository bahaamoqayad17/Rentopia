import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { toast } from 'sonner';

interface ViolationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  violation?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export const ViolationDialog = ({ open, onOpenChange, violation, onSave, isLoading = false }: ViolationDialogProps) => {
  const [formData, setFormData] = useState({
    vehicleId: '',
    bookingId: '',
    customerId: '',
    type: 'traffic',
    description: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    referenceNumber: '',
  });

  useEffect(() => {
    if (open) {
      if (violation) {
        // Extract IDs from objects if needed
        const vehicleIdValue = typeof violation.vehicleId === 'object' && violation.vehicleId !== null
          ? (violation.vehicleId as any)._id?.toString() || violation.vehicleId.toString()
          : violation.vehicleId || '';
        const bookingIdValue = typeof violation.bookingId === 'object' && violation.bookingId !== null
          ? (violation.bookingId as any)._id?.toString() || violation.bookingId.toString()
          : violation.bookingId || '';
        const customerIdValue = typeof violation.customerId === 'object' && violation.customerId !== null
          ? (violation.customerId as any)._id?.toString() || violation.customerId.toString()
          : violation.customerId || '';
        
        // Format date for input
        const dateValue = violation.date
          ? (typeof violation.date === 'string' ? violation.date : new Date(violation.date).toISOString().split('T')[0])
          : new Date().toISOString().split('T')[0];
        
        // Get amount from fine or amount field
        const amountValue = violation.fine || violation.amount || 0;
        
        const violationData = {
          vehicleId: vehicleIdValue,
          bookingId: bookingIdValue,
          customerId: customerIdValue,
          type: (violation.type || 'traffic') as 'traffic' | 'parking' | 'speeding' | 'accident' | 'other',
          description: violation.description || '',
          amount: amountValue,
          date: dateValue,
          status: violation.status || 'pending',
          referenceNumber: violation.referenceNumber || violation.violationNumber || `V${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        };
        
        setFormData(violationData);
      } else {
        setFormData({
          vehicleId: '',
          bookingId: '',
          customerId: '',
          type: 'traffic',
          description: '',
          amount: 0,
          date: new Date().toISOString().split('T')[0],
          status: 'pending',
          referenceNumber: `V${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        });
      }
    }
  }, [violation, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData({
        vehicleId: '',
        bookingId: '',
        customerId: '',
        type: 'traffic',
        description: '',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        referenceNumber: `V${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      });
    }
  }, [open]);

  const handleSubmit = () => {
    if (isLoading) return;
    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent 
        className="max-w-2xl"
        key={(violation as any)?._id || violation?.violationNumber || 'new'}
      >
        <DialogHeader>
          <DialogTitle>{violation ? 'تعديل مخالفة' : 'إضافة مخالفة جديدة'}</DialogTitle>
          <DialogDescription>تسجيل تفاصيل المخالفة المرورية</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>الرقم المرجعي</Label>
            <Input value={formData.referenceNumber} disabled />
          </div>

          <div className="space-y-2">
            <Label>نوع المخالفة</Label>
            <Select 
              value={formData.type || 'traffic'} 
              onValueChange={(value) => setFormData({ ...formData, type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع المخالفة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="traffic">مرورية</SelectItem>
                <SelectItem value="parking">مواقف</SelectItem>
                <SelectItem value="speeding">سرعة</SelectItem>
                <SelectItem value="accident">حادث</SelectItem>
                <SelectItem value="other">أخرى</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2 space-y-2">
            <Label>الوصف</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="وصف المخالفة..."
            />
          </div>

          <div className="space-y-2">
            <Label>المبلغ (ريال)</Label>
            <Input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <Label>التاريخ</Label>
            <DatePicker
              value={formData.date}
              onStringChange={(dateString) => setFormData({ ...formData, date: dateString })}
              placeholder="اختر التاريخ"
            />
          </div>

          <div className="space-y-2">
            <Label>الحالة</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">معلقة</SelectItem>
                <SelectItem value="paid">مدفوعة</SelectItem>
                <SelectItem value="disputed">متنازع</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            إلغاء
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'جاري الحفظ...' : 'حفظ'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};