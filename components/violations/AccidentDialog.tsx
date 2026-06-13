import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { DatePicker } from '@/components/ui/date-picker';
import { toast } from 'sonner';

interface AccidentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accident?: any;
  onSave: (data: any) => void;
}

export const AccidentDialog = ({ open, onOpenChange, accident, onSave }: AccidentDialogProps) => {
  const [formData, setFormData] = useState({
    vehicleId: '',
    bookingId: '',
    customerId: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
    description: '',
    damages: '',
    estimatedCost: 0,
    insuranceClaim: false,
    claimNumber: '',
    status: 'reported',
  });

  useEffect(() => {
    if (accident) {
      setFormData(accident);
    } else {
      setFormData({
        vehicleId: '',
        bookingId: '',
        customerId: '',
        date: new Date().toISOString().split('T')[0],
        location: '',
        description: '',
        damages: '',
        estimatedCost: 0,
        insuranceClaim: false,
        claimNumber: '',
        status: 'reported',
      });
    }
  }, [accident, open]);

  const handleSubmit = () => {
    onSave(formData);
    toast.success(accident ? 'تم تحديث الحادث' : 'تم تسجيل الحادث');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{accident ? 'تعديل حادث' : 'تسجيل حادث جديد'}</DialogTitle>
          <DialogDescription>تسجيل تفاصيل الحادث والأضرار</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>التاريخ</Label>
            <DatePicker
              value={formData.date}
              onStringChange={(dateString) => setFormData({ ...formData, date: dateString })}
              placeholder="اختر التاريخ"
            />
          </div>

          <div className="space-y-2">
            <Label>الموقع</Label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="مكان وقوع الحادث"
            />
          </div>

          <div className="col-span-2 space-y-2">
            <Label>وصف الحادث</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="تفاصيل ما حدث..."
              rows={3}
            />
          </div>

          <div className="col-span-2 space-y-2">
            <Label>الأضرار</Label>
            <Textarea
              value={formData.damages}
              onChange={(e) => setFormData({ ...formData, damages: e.target.value })}
              placeholder="وصف الأضرار الناتجة..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>التكلفة المقدرة (ريال)</Label>
            <Input
              type="number"
              value={formData.estimatedCost}
              onChange={(e) => setFormData({ ...formData, estimatedCost: Number(e.target.value) })}
            />
          </div>

          <div className="space-y-2">
            <Label>الحالة</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="reported">مبلّغ</SelectItem>
                <SelectItem value="under_review">قيد المراجعة</SelectItem>
                <SelectItem value="approved">موافق عليه</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
                <SelectItem value="completed">مكتمل</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2 p-4 bg-muted/50 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="insurance-claim">مطالبة تأمين</Label>
              <Switch
                id="insurance-claim"
                checked={formData.insuranceClaim}
                onCheckedChange={(checked) => setFormData({ ...formData, insuranceClaim: checked })}
              />
            </div>

            {formData.insuranceClaim && (
              <div className="space-y-2">
                <Label>رقم المطالبة</Label>
                <Input
                  value={formData.claimNumber}
                  onChange={(e) => setFormData({ ...formData, claimNumber: e.target.value })}
                  placeholder="INS-2024-XXX"
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>إلغاء</Button>
          <Button onClick={handleSubmit}>حفظ</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};