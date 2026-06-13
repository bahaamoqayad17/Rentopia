import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { toast } from 'sonner';

interface RequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (category: string, startDate: string, endDate: string, price: number) => void;
}

export const RequestDialog = ({ open, onOpenChange, onSubmit }: RequestDialogProps) => {
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [price, setPrice] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(category, startDate, endDate, price);
    toast.success('تم إرسال الطلب للمكاتب الأخرى');
    onOpenChange(false);
    setCategory('');
    setStartDate('');
    setEndDate('');
    setPrice(0);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>طلب سيارة من السوق</DialogTitle>
          <DialogDescription>
            اطلب سيارة من المكاتب الأخرى المشاركة في السوق
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">فئة السيارة *</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="اختر الفئة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="سيدان">سيدان</SelectItem>
                <SelectItem value="هاتشباك">هاتشباك</SelectItem>
                <SelectItem value="دفع رباعي">دفع رباعي</SelectItem>
                <SelectItem value="رياضية">رياضية</SelectItem>
                <SelectItem value="عائلية">عائلية</SelectItem>
                <SelectItem value="فان">فان</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">تاريخ البداية *</Label>
              <DatePicker
                value={startDate}
                onStringChange={setStartDate}
                placeholder="اختر تاريخ البداية"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">تاريخ النهاية *</Label>
              <DatePicker
                value={endDate}
                onStringChange={setEndDate}
                placeholder="اختر تاريخ النهاية"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">السعر المقترح (ريال) *</Label>
            <Input
              id="price"
              type="number"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value))}
              required
            />
            <p className="text-xs text-muted-foreground">
              السعر الذي أنت مستعد لدفعه للمكتب المؤجر
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              إلغاء
            </Button>
            <Button type="submit">
              إرسال الطلب
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
