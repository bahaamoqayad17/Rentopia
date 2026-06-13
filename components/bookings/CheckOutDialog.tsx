import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Camera } from 'lucide-react';

interface CheckOutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
  onComplete: (data: CheckOutData) => void;
}

export interface CheckOutData {
  startMileage: number;
  startFuel: number;
  images: string[];
  notes: string;
}

export const CheckOutDialog = ({ open, onOpenChange, booking, onComplete }: CheckOutDialogProps) => {
  const [formData, setFormData] = useState<CheckOutData>({
    startMileage: 0,
    startFuel: 100,
    images: [],
    notes: '',
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages = Array.from(files).map(file => URL.createObjectURL(file));
      setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
    }
  };

  const handleSubmit = () => {
    onComplete(formData);
    toast.success('تم تسليم السيارة للعميل بنجاح');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تسليم السيارة (Check-out)</DialogTitle>
          <DialogDescription>
            تسجيل بيانات تسليم السيارة للعميل
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>قراءة العداد (البداية)</Label>
              <Input
                type="number"
                value={formData.startMileage}
                onChange={(e) => setFormData({ ...formData, startMileage: Number(e.target.value) })}
                placeholder="قراءة العداد الحالية"
              />
            </div>

            <div className="space-y-2">
              <Label>مستوى الوقود %</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.startFuel}
                onChange={(e) => setFormData({ ...formData, startFuel: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>ملاحظات</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="أي ملاحظات عن حالة السيارة..."
            />
          </div>

          <div className="space-y-2">
            <Label>صور السيارة قبل التسليم</Label>
            <div className="grid grid-cols-3 gap-2">
              {formData.images.map((img, idx) => (
                <img key={idx} src={img} alt="صورة" className="w-full h-24 object-cover rounded" />
              ))}
              <label className="border-2 border-dashed rounded flex items-center justify-center h-24 cursor-pointer hover:bg-muted/50">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <Camera className="h-6 w-6 text-muted-foreground" />
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              التقط صور من جميع جوانب السيارة لتوثيق حالتها
            </p>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              💡 تأكد من فحص السيارة بالكامل وتوثيق أي خدوش أو أضرار موجودة مسبقاً
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit}>
            تأكيد التسليم
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};