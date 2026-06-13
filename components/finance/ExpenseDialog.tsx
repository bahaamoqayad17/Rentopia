import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';

interface Expense {
  id: string;
  type: string;
  description: string;
  amount: number;
  date: string;
  category: 'maintenance' | 'salary' | 'insurance' | 'fuel' | 'rent' | 'subscription' | 'utilities' | 'other';
  expenseType: 'fixed' | 'variable';
  recurring: boolean;
  recurringFrequency?: 'monthly' | 'quarterly' | 'yearly';
  employeeId?: string;
  branchId?: string;
}

interface ExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Expense | null;
  onSave: (expense: Partial<Expense>) => void;
  employees: Array<{
    _id: string;
    name: string;
    position?: string;
  }>;
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
  }>;
  isLoading?: boolean;
}

const getDefaultFormData = () => ({
  type: '',
  description: '',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  category: 'other' as const,
  expenseType: 'variable' as const,
  recurring: false,
  recurringFrequency: 'monthly' as const,
  employeeId: '',
  branchId: '',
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

export const ExpenseDialog = ({ open, onOpenChange, expense, onSave, employees, branches, isLoading = false }: ExpenseDialogProps) => {
  const { register, handleSubmit, setValue, watch, reset } = useForm({
    defaultValues: getDefaultFormData()
  });

  // Update form data when expense prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (expense) {
        const expenseData = {
          type: expense.type || '',
          description: expense.description || '',
          amount: expense.amount || 0,
          date: expense.date || new Date().toISOString().split('T')[0],
          category: expense.category || 'other',
          expenseType: expense.expenseType || 'variable',
          recurring: expense.recurring || false,
          recurringFrequency: expense.recurringFrequency || 'monthly',
          employeeId: extractId(expense.employeeId) || '',
          branchId: extractId(expense.branchId) || '',
        };
        reset(expenseData);
      } else {
        reset(getDefaultFormData());
      }
    }
  }, [expense, open, reset]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      reset(getDefaultFormData());
    }
  }, [open, reset]);

  const category = watch('category');
  const expenseType = watch('expenseType');
  const recurring = watch('recurring');

  const onSubmit = (data: any) => {
    if (isLoading) return;
    onSave(data);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{expense ? 'تعديل مصروف' : 'إضافة مصروف جديد'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>الفئة</Label>
              <Select 
                value={category}
                onValueChange={(value) => setValue('category', value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="maintenance">صيانة</SelectItem>
                  <SelectItem value="salary">رواتب</SelectItem>
                  <SelectItem value="insurance">تأمين</SelectItem>
                  <SelectItem value="fuel">وقود</SelectItem>
                  <SelectItem value="rent">إيجار</SelectItem>
                  <SelectItem value="subscription">اشتراكات</SelectItem>
                  <SelectItem value="utilities">خدمات</SelectItem>
                  <SelectItem value="other">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>نوع المصروف</Label>
              <Select 
                value={expenseType}
                onValueChange={(value) => setValue('expenseType', value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">ثابت</SelectItem>
                  <SelectItem value="variable">متغير</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>اسم المصروف</Label>
            <Input {...register('type')} placeholder="مثال: إيجار المكتب" required />
          </div>

          <div className="space-y-2">
            <Label>الوصف</Label>
            <Textarea {...register('description')} placeholder="تفاصيل المصروف" rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>المبلغ (ريال)</Label>
              <Input 
                {...register('amount', { valueAsNumber: true })} 
                type="number" 
                step="0.01"
                placeholder="0.00" 
                required 
              />
            </div>

            <div className="space-y-2">
              <Label>التاريخ</Label>
              <DatePicker
                value={watch('date')}
                onStringChange={(dateString) => setValue('date', dateString)}
                placeholder="اختر التاريخ"
                required
              />
            </div>
          </div>

          {category === 'salary' && (
            <div className="space-y-2">
              <Label>الموظف (اختياري)</Label>
              <Select 
                value={watch('employeeId') || undefined}
                onValueChange={(value) => setValue('employeeId', value === 'none' ? '' : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر موظف" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون موظف محدد</SelectItem>
                  {employees.length === 0 ? (
                    <SelectItem value="" disabled>
                      لا يوجد موظفون متاحون
                    </SelectItem>
                  ) : (
                    employees.map((emp) => (
                      <SelectItem key={emp._id} value={emp._id}>
                        {emp.name} {emp.position ? `- ${emp.position}` : ''}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>الفرع (اختياري)</Label>
            <Select 
              value={watch('branchId') || undefined}
              onValueChange={(value) => setValue('branchId', value === 'none' ? '' : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر فرع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">جميع الفروع</SelectItem>
                {branches.length === 0 ? (
                  <SelectItem value="" disabled>
                    لا توجد فروع متاحة
                  </SelectItem>
                ) : (
                  branches.map((branch) => (
                    <SelectItem key={branch._id} value={branch._id}>
                      {branch.name} {branch.city ? `- ${branch.city}` : ''}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2 space-x-reverse">
              <Checkbox 
                id="recurring"
                checked={recurring}
                onCheckedChange={(checked) => setValue('recurring', checked as boolean)}
              />
              <Label htmlFor="recurring" className="cursor-pointer">
                مصروف متكرر
              </Label>
            </div>

            {recurring && (
              <div className="mr-6 space-y-2">
                <Label>تكرار المصروف</Label>
                <Select 
                  value={watch('recurringFrequency')}
                  onValueChange={(value) => setValue('recurringFrequency', value as any)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">شهري</SelectItem>
                    <SelectItem value="quarterly">ربع سنوي</SelectItem>
                    <SelectItem value="yearly">سنوي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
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
              {isLoading ? 'جاري الحفظ...' : expense ? 'حفظ التعديلات' : 'إضافة المصروف'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
