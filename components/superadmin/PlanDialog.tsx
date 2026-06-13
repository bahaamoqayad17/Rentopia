import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { X } from "lucide-react";

interface Plan {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  maxVehicles: number;
  maxUsers: number;
  features: string[];
  isActive?: boolean;
}

interface PlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: Plan | null;
  onSave: (plan: Partial<Plan>) => void;
  isLoading?: boolean;
}

const getDefaultFormData = (): Partial<Plan> => ({
  name: "",
  description: "",
  price: 0,
  billingCycle: "monthly",
  maxVehicles: 0,
  maxUsers: 0,
  features: [],
  isActive: true,
});

export function PlanDialog({
  open,
  onOpenChange,
  plan,
  onSave,
  isLoading = false,
}: PlanDialogProps) {
  const [formData, setFormData] = useState<Partial<Plan>>(getDefaultFormData());
  const [newFeature, setNewFeature] = useState("");

  // Update form data when plan prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (plan) {
        setFormData({
          name: plan.name || "",
          description: plan.description || "",
          price: plan.price || 0,
          billingCycle: plan.billingCycle || "monthly",
          maxVehicles: plan.maxVehicles || 0,
          maxUsers: plan.maxUsers || 0,
          features: Array.isArray(plan.features) ? [...plan.features] : [],
          isActive: plan.isActive !== undefined ? plan.isActive : true,
        });
      } else {
        setFormData(getDefaultFormData());
      }
    }
  }, [plan, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
      setNewFeature("");
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!formData.name || !formData.price) {
      toast.error("الرجاء إدخال اسم الخطة والسعر");
      return;
    }

    if (formData.maxVehicles === undefined || formData.maxUsers === undefined) {
      toast.error("الرجاء إدخال عدد المستخدمين والمركبات");
      return;
    }

    onSave(formData);
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData({
        ...formData,
        features: [...(formData.features || []), newFeature.trim()],
      });
      setNewFeature("");
    }
  };

  const removeFeature = (index: number) => {
    const updatedFeatures = formData.features?.filter((_, i) => i !== index) || [];
    setFormData({
      ...formData,
      features: updatedFeatures,
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        key={(plan as any)?._id || (plan as any)?.id || "new"}
      >
        <DialogHeader>
          <DialogTitle>{plan ? "تعديل الخطة" : "إضافة خطة جديدة"}</DialogTitle>
          <DialogDescription>
            {plan
              ? "تعديل تفاصيل الخطة"
              : "إضافة خطة اشتراك جديدة"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">اسم الخطة *</Label>
            <Input
              id="name"
              value={formData.name || ""}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="مثال: خطة أساسية"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="وصف الخطة..."
              rows={3}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">السعر (ريال) *</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: parseFloat(e.target.value) || 0,
                  })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="billingCycle">دورة الفوترة *</Label>
              <Select
                value={formData.billingCycle || "monthly"}
                onValueChange={(value: "monthly" | "yearly") =>
                  setFormData({ ...formData, billingCycle: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">شهري</SelectItem>
                  <SelectItem value="yearly">سنوي</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="maxUsers">عدد المستخدمين *</Label>
              <Input
                id="maxUsers"
                type="number"
                min="0"
                value={formData.maxUsers || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxUsers: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="0 = غير محدود"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxVehicles">عدد المركبات *</Label>
              <Input
                id="maxVehicles"
                type="number"
                min="0"
                value={formData.maxVehicles || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxVehicles: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="0 = غير محدود"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>المميزات</Label>
            <div className="flex gap-2">
              <Input
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="أضف ميزة جديدة..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
              />
              <Button type="button" onClick={addFeature} variant="outline">
                إضافة
              </Button>
            </div>
            {formData.features && formData.features.length > 0 && (
              <div className="space-y-2 mt-2">
                {formData.features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-muted rounded-md"
                  >
                    <span className="text-sm">{feature}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFeature(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="space-y-0.5">
              <Label htmlFor="isActive">الحالة</Label>
              <p className="text-sm text-muted-foreground">
                تفعيل أو تعطيل الخطة
              </p>
            </div>
            <Switch
              id="isActive"
              checked={formData.isActive !== undefined ? formData.isActive : true}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked })
              }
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
              {isLoading
                ? "جاري الحفظ..."
                : plan
                ? "حفظ التعديلات"
                : "إضافة الخطة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
