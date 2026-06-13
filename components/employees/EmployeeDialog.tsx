import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import type { Employee } from '@/data/mockData';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface EmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee?: Employee | null;
  onSave: (employee: Partial<Employee>) => void;
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
    address?: string;
  }>;
  isLoading?: boolean;
}

const getDefaultFormData = () => ({
  name: '',
  email: '',
  phone: '',
  position: '',
  department: 'operations',
  salary: 0,
  hireDate: new Date().toISOString().split('T')[0],
  branchId: '',
  status: 'active',
  idNumber: '',
  address: '',
  bankAccount: '',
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

export const EmployeeDialog = ({ open, onOpenChange, employee, onSave, branches, isLoading = false }: EmployeeDialogProps) => {
  const { register, handleSubmit, setValue, watch, reset } = useForm({
    defaultValues: getDefaultFormData()
  });

  // Update form data when employee prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (employee) {
        // Convert branchId from object to string if needed
        const branchIdValue = extractId(employee.branchId);
        
        // Format hireDate for input field
        const hireDateValue = formatDateForInput((employee as any).hireDate);
        
        const employeeData = {
          name: employee.name || '',
          email: employee.email || '',
          phone: employee.phone || '',
          position: employee.position || '',
          department: employee.department || 'operations',
          salary: employee.salary || 0,
          hireDate: hireDateValue,
          branchId: branchIdValue || '',
          status: employee.status || 'active',
          idNumber: (employee as any).idNumber || '',
          address: (employee as any).address || '',
          bankAccount: (employee as any).bankAccount || '',
        };
        
        reset(employeeData);
      } else {
        reset(getDefaultFormData());
      }
    }
  }, [employee, open, reset]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      reset(getDefaultFormData());
    }
  }, [open, reset]);

  const department = watch('department');
  const branchId = watch('branchId');
  const status = watch('status');

  const onSubmit = (data: any) => {
    if (isLoading) return;
    onSave(data);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{employee ? 'تعديل بيانات موظف' : 'إضافة موظف جديد'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Tabs defaultValue="basic" dir="rtl">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">البيانات الأساسية</TabsTrigger>
              <TabsTrigger value="work">بيانات العمل</TabsTrigger>
              <TabsTrigger value="financial">البيانات المالية</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الاسم الكامل *</Label>
                  <Input {...register('name')} placeholder="أدخل الاسم الكامل" required />
                </div>

                <div className="space-y-2">
                  <Label>رقم الهوية *</Label>
                  <Input {...register('idNumber')} placeholder="رقم الهوية" required />
                </div>

                <div className="space-y-2">
                  <Label>البريد الإلكتروني *</Label>
                  <Input {...register('email')} type="email" placeholder="email@example.com" required />
                </div>

                <div className="space-y-2">
                  <Label>رقم الجوال *</Label>
                  <Input {...register('phone')} placeholder="05xxxxxxxx" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label>العنوان</Label>
                <Textarea {...register('address')} placeholder="عنوان السكن" rows={2} />
              </div>
            </TabsContent>

            <TabsContent value="work" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>المنصب *</Label>
                  <Input {...register('position')} placeholder="مثال: مدير الفرع" required />
                </div>

                <div className="space-y-2">
                  <Label>القسم *</Label>
                  <Select 
                    value={department}
                    onValueChange={(value) => setValue('department', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="operations">العمليات</SelectItem>
                      <SelectItem value="maintenance">الصيانة</SelectItem>
                      <SelectItem value="sales">المبيعات</SelectItem>
                      <SelectItem value="admin">الإدارة</SelectItem>
                      <SelectItem value="finance">المالية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>الفرع *</Label>
                  <Select 
                    value={branchId}
                    onValueChange={(value) => setValue('branchId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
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

                <div className="space-y-2">
                  <Label>الحالة *</Label>
                  <Select 
                    value={status}
                    onValueChange={(value) => setValue('status', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">نشط</SelectItem>
                      <SelectItem value="inactive">غير نشط</SelectItem>
                      <SelectItem value="on_leave">في إجازة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>تاريخ التعيين *</Label>
                  <DatePicker
                    value={watch('hireDate')}
                    onStringChange={(dateString) => setValue('hireDate', dateString)}
                    placeholder="اختر تاريخ التعيين"
                    required
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="financial" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الراتب الشهري (ريال) *</Label>
                  <Input 
                    {...register('salary', { valueAsNumber: true })} 
                    type="number" 
                    step="100"
                    placeholder="0" 
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label>رقم الحساب البنكي</Label>
                  <Input {...register('bankAccount')} placeholder="SAxxxxxxxxxx" />
                </div>
              </div>

              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-2">ملخص الراتب</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">الراتب الشهري:</span>
                    <span className="font-bold">{watch('salary')?.toLocaleString() || 0} ريال</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">الراتب السنوي:</span>
                    <span className="font-bold">{((watch('salary') || 0) * 12).toLocaleString()} ريال</span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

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
              {isLoading ? 'جاري الحفظ...' : employee ? 'حفظ التعديلات' : 'إضافة الموظف'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
