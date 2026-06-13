import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { getCustomers } from '@/actions/customer-actions';

interface InvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice?: any;
  onSave: (data: any) => void;
  isLoading?: boolean;
}

export const InvoiceDialog = ({ open, onOpenChange, invoice, onSave, isLoading = false }: InvoiceDialogProps) => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [formData, setFormData] = useState({
    bookingId: '',
    customerId: '',
    invoiceNumber: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    subtotal: 0,
    vatRate: 15,
    status: 'draft',
  });

  // Load customers when dialog opens
  useEffect(() => {
    if (open) {
      loadCustomers();
    }
  }, [open]);

  const loadCustomers = async () => {
    setLoadingCustomers(true);
    try {
      const result = await getCustomers({ limit: 1000 });
      if (result.success && result.data) {
        setCustomers(result.data);
      }
    } catch (error) {
      console.error('Error loading customers:', error);
      toast.error('فشل في تحميل قائمة العملاء');
    } finally {
      setLoadingCustomers(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (invoice) {
        // Format dates for input fields
        const dateValue = invoice.date
          ? (typeof invoice.date === 'string' ? invoice.date : new Date(invoice.date).toISOString().split('T')[0])
          : new Date().toISOString().split('T')[0];
        const dueDateValue = invoice.dueDate
          ? (typeof invoice.dueDate === 'string' ? invoice.dueDate : new Date(invoice.dueDate).toISOString().split('T')[0])
          : '';
        
        setFormData({
          bookingId: typeof invoice.bookingId === 'object' && invoice.bookingId !== null
            ? (invoice.bookingId as any)._id?.toString() || invoice.bookingId.toString()
            : invoice.bookingId || '',
          customerId: typeof invoice.customerId === 'object' && invoice.customerId !== null
            ? (invoice.customerId as any)._id?.toString() || invoice.customerId.toString()
            : invoice.customerId || '',
          invoiceNumber: invoice.invoiceNumber || '',
          date: dateValue,
          dueDate: dueDateValue,
          subtotal: invoice.subtotal || 0,
          vatRate: invoice.vatRate || 15,
          status: invoice.status || 'draft',
        });
      } else {
        const year = new Date().getFullYear();
        const num = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
        setFormData({
          bookingId: '',
          customerId: '',
          invoiceNumber: `INV-${year}-${num}`,
          date: new Date().toISOString().split('T')[0],
          dueDate: '',
          subtotal: 0,
          vatRate: 15,
          status: 'draft',
        });
      }
    }
  }, [invoice, open]);

  const calculateTotal = () => {
    const vatAmount = (formData.subtotal * formData.vatRate) / 100;
    return formData.subtotal + vatAmount;
  };

  const handleSubmit = () => {
    if (isLoading) return;
    
    // Validation
    if (!formData.customerId) {
      toast.error('الرجاء اختيار العميل');
      return;
    }
    
    if (!formData.dueDate) {
      toast.error('الرجاء اختيار تاريخ الاستحقاق');
      return;
    }
    
    if (formData.subtotal <= 0) {
      toast.error('الرجاء إدخال المبلغ');
      return;
    }
    
    const vatAmount = (formData.subtotal * formData.vatRate) / 100;
    const total = formData.subtotal + vatAmount;
    
    onSave({
      customerId: formData.customerId,
      issueDate: new Date(formData.date),
      dueDate: new Date(formData.dueDate),
      subtotal: formData.subtotal,
      tax: vatAmount,
      total: total,
      notes: '',
    });
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{invoice ? 'تعديل فاتورة' : 'إنشاء فاتورة جديدة'}</DialogTitle>
          <DialogDescription>تفاصيل الفاتورة الضريبية</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>رقم الفاتورة</Label>
            <Input value={formData.invoiceNumber} disabled />
          </div>

          <div className="space-y-2">
            <Label>العميل *</Label>
            <Select
              value={formData.customerId}
              onValueChange={(value) => setFormData({ ...formData, customerId: value })}
              disabled={loadingCustomers || !!invoice}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingCustomers ? "جاري التحميل..." : "اختر العميل"} />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer._id} value={customer._id}>
                    {customer.name} - {customer.phone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Label>تاريخ الاستحقاق</Label>
            <DatePicker
              value={formData.dueDate}
              onStringChange={(dateString) => setFormData({ ...formData, dueDate: dateString })}
              placeholder="اختر تاريخ الاستحقاق"
            />
          </div>

          <div className="space-y-2">
            <Label>المبلغ قبل الضريبة (ريال)</Label>
            <NumberInput
              value={formData.subtotal}
              onChange={(value) => setFormData({ ...formData, subtotal: value })}
              min={0}
              placeholder="0"
            />
          </div>

          <div className="col-span-2 p-4 bg-muted/50 rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span>المبلغ قبل الضريبة:</span>
              <span className="font-bold">{formData.subtotal.toLocaleString()} ريال</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>الضريبة ({formData.vatRate}%):</span>
              <span className="font-bold">{((formData.subtotal * formData.vatRate) / 100).toLocaleString()} ريال</span>
            </div>
            <div className="flex justify-between pt-2 border-t">
              <span className="font-bold">الإجمالي:</span>
              <span className="font-bold text-green-600">{calculateTotal().toLocaleString()} ريال</span>
            </div>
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