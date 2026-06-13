import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DatePicker } from '@/components/ui/date-picker';
import { toast } from 'sonner';
import { getPlans } from '@/actions/subscription-actions';

interface Tenant {
  _id?: string;
  name: string;
  email: string;
  commercial_number: string;
  tax_number?: string;
  id_number?: string;
  bank_iban?: string;
  bank_name?: string;
  subscription_plan?: any;
  subscription_status?: string;
  subscription_start_date?: Date | string;
  subscription_end_date?: Date | string;
  max_vehicles?: number;
  max_users?: number;
  documents?: string[];
  isActive?: boolean;
}

interface TenantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenant?: Tenant | null;
  onSave: (tenant: Partial<Tenant>) => void;
  isLoading?: boolean;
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

// Helper function to format date for input field (YYYY-MM-DD)
const formatDateForInput = (date: Date | string | undefined): string => {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

const getDefaultFormData = (): Partial<Tenant> => ({
  name: '',
  email: '',
  commercial_number: '',
  tax_number: '',
  id_number: '',
  bank_iban: '',
  bank_name: '',
  subscription_plan: 'none',
  subscription_status: 'active',
  subscription_start_date: '',
  subscription_end_date: '',
  max_vehicles: 0,
  max_users: 0,
  documents: [],
  isActive: true,
});

export function TenantDialog({ 
  open, 
  onOpenChange, 
  tenant, 
  onSave, 
  isLoading = false 
}: TenantDialogProps) {
  const [formData, setFormData] = useState<Partial<Tenant>>(getDefaultFormData());
  const [plans, setPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);

  // Fetch available plans when dialog opens
  useEffect(() => {
    if (open) {
      fetchPlans();
    }
  }, [open]);

  const fetchPlans = async () => {
    setLoadingPlans(true);
    try {
      const result = await getPlans(true); // Get only active plans
      if (result.success && result.data) {
        setPlans(result.data);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoadingPlans(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (tenant) {
        const planId = extractId(tenant.subscription_plan);
        setFormData({
          name: tenant.name || '',
          email: tenant.email || '',
          commercial_number: tenant.commercial_number || '',
          tax_number: tenant.tax_number || '',
          id_number: tenant.id_number || '',
          bank_iban: tenant.bank_iban || '',
          bank_name: tenant.bank_name || '',
          subscription_plan: planId || 'none',
          subscription_status: tenant.subscription_status || 'active',
          subscription_start_date: formatDateForInput(tenant.subscription_start_date),
          subscription_end_date: formatDateForInput(tenant.subscription_end_date),
          max_vehicles: tenant.max_vehicles || 0,
          max_users: tenant.max_users || 0,
          documents: tenant.documents || [],
          isActive: tenant.isActive !== undefined ? tenant.isActive : true,
        });
      } else {
        setFormData(getDefaultFormData());
      }
    }
  }, [tenant, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    
    if (!formData.name || !formData.email || !formData.commercial_number) {
      toast.error('يرجى ملء جميع الحقول المطلوبة (الاسم، البريد، الرقم التجاري)');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('يرجى إدخال بريد إلكتروني صحيح');
      return;
    }

    // Prepare data for submission - convert 'none' to empty string for subscription_plan
    const dataToSave = {
      ...formData,
      subscription_plan: formData.subscription_plan === 'none' ? undefined : formData.subscription_plan,
    };

    onSave(dataToSave);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isLoading && onOpenChange(open)}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{tenant ? 'تعديل المكتب' : 'إضافة مكتب جديد'}</DialogTitle>
          <DialogDescription>
            {tenant ? 'تعديل بيانات المكتب' : 'إضافة مكتب جديد للنظام'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" dir="rtl">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">البيانات الأساسية</TabsTrigger>
              <TabsTrigger value="registration">بيانات التسجيل</TabsTrigger>
              <TabsTrigger value="banking">البيانات البنكية</TabsTrigger>
              <TabsTrigger value="subscription">الاشتراك</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم المكتب *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: مكتب الرياض للتأجير"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="example@domain.com"
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="commercial_number">الرقم التجاري *</Label>
                  <Input
                    id="commercial_number"
                    value={formData.commercial_number}
                    onChange={(e) => setFormData({ ...formData, commercial_number: e.target.value })}
                    placeholder="الرقم التجاري للمنشأة"
                    required
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="registration" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tax_number">الرقم الضريبي</Label>
                  <Input
                    id="tax_number"
                    value={formData.tax_number}
                    onChange={(e) => setFormData({ ...formData, tax_number: e.target.value })}
                    placeholder="الرقم الضريبي"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="id_number">رقم الهوية / السجل المدني</Label>
                  <Input
                    id="id_number"
                    value={formData.id_number}
                    onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                    placeholder="رقم الهوية أو السجل المدني"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="banking" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bank_name">اسم البنك</Label>
                  <Input
                    id="bank_name"
                    value={formData.bank_name}
                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                    placeholder="مثال: البنك الأهلي"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bank_iban">رقم الآيبان (IBAN)</Label>
                  <Input
                    id="bank_iban"
                    value={formData.bank_iban}
                    onChange={(e) => setFormData({ ...formData, bank_iban: e.target.value })}
                    placeholder="SAxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    maxLength={34}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="subscription" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="subscription_plan">خطة الاشتراك</Label>
                  <Select
                    value={formData.subscription_plan || 'none'}
                    onValueChange={(value) => setFormData({ ...formData, subscription_plan: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingPlans ? 'جاري التحميل...' : 'اختر الخطة'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">بدون خطة</SelectItem>
                      {plans.map((plan) => (
                        <SelectItem key={plan._id} value={plan._id}>
                          {plan.name} - {plan.price} ريال / {plan.billingCycle === 'monthly' ? 'شهري' : 'سنوي'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subscription_status">حالة الاشتراك</Label>
                  <Select
                    value={formData.subscription_status}
                    onValueChange={(value) => setFormData({ ...formData, subscription_status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">نشط</SelectItem>
                      <SelectItem value="suspended">معلق</SelectItem>
                      <SelectItem value="cancelled">ملغي</SelectItem>
                      <SelectItem value="expired">منتهي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subscription_start_date">تاريخ بداية الاشتراك</Label>
                  <DatePicker
                    value={formData.subscription_start_date as string}
                    onStringChange={(dateString) => 
                      setFormData({ ...formData, subscription_start_date: dateString })
                    }
                    placeholder="اختر التاريخ"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subscription_end_date">تاريخ نهاية الاشتراك</Label>
                  <DatePicker
                    value={formData.subscription_end_date as string}
                    onStringChange={(dateString) => 
                      setFormData({ ...formData, subscription_end_date: dateString })
                    }
                    placeholder="اختر التاريخ"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_users">الحد الأقصى للمستخدمين</Label>
                  <Input
                    id="max_users"
                    type="number"
                    min="0"
                    value={formData.max_users}
                    onChange={(e) => setFormData({ ...formData, max_users: parseInt(e.target.value) || 0 })}
                    placeholder="0 = غير محدود"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_vehicles">الحد الأقصى للمركبات</Label>
                  <Input
                    id="max_vehicles"
                    type="number"
                    min="0"
                    value={formData.max_vehicles}
                    onChange={(e) => setFormData({ ...formData, max_vehicles: parseInt(e.target.value) || 0 })}
                    placeholder="0 = غير محدود"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'جاري الحفظ...' : tenant ? 'حفظ التعديلات' : 'إضافة المكتب'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
