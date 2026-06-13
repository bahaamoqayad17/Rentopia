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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Branch } from "@/data/mockData";
import { toast } from "sonner";

interface BranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branch?: Branch | null;
  onSave: (branch: Partial<Branch>) => void;
  users?: Array<{ _id: string; name: string; email?: string }>;
  isLoading?: boolean;
}

// Helper function to extract ID from object or string
const extractId = (value: any): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    return value._id?.toString() || value.toString() || "";
  }
  return "";
};

const getDefaultFormData = (): Partial<Branch> => ({
  name: "",
  city: "",
  address: "",
  phone: "",
  manager: "none",
});

export const BranchDialog = ({
  open,
  onOpenChange,
  branch,
  onSave,
  users = [],
  isLoading = false,
}: BranchDialogProps) => {
  const [formData, setFormData] = useState<Partial<Branch>>(
    getDefaultFormData()
  );

  // Update form data when branch prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (branch) {
        // Extract manager ID from populated object
        const managerId = extractId(
          (branch as any).manager || (branch as any).managerId
        );
        const branchData = {
          name: branch.name || "",
          city: branch.city || "",
          address: branch.address || "",
          phone: branch.phone || "",
          manager: managerId || "none",
        };
        setFormData(branchData);
      } else {
        setFormData(getDefaultFormData());
      }
    }
  }, [branch, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    // Convert "none" back to empty string for saving
    const dataToSave = {
      ...formData,
      manager: formData.manager === "none" ? "" : formData.manager,
    };
    onSave(dataToSave);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{branch ? "تعديل الفرع" : "إضافة فرع جديد"}</DialogTitle>
          <DialogDescription>
            {branch ? "تحديث معلومات الفرع" : "أدخل بيانات الفرع الجديد"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">اسم الفرع *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">المدينة *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">رقم الهاتف *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">العنوان *</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manager">اسم المدير</Label>
            <Select
              value={formData.manager || "none"}
              onValueChange={(value) =>
                setFormData({ ...formData, manager: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر المدير (اختياري)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون مدير</SelectItem>
                {users.length === 0 ? (
                  <SelectItem value="no-users" disabled>
                    لا يوجد مستخدمون متاحون
                  </SelectItem>
                ) : (
                  users.map((user) => (
                    <SelectItem key={user._id} value={user._id}>
                      {user.name} {user.email ? `(${user.email})` : ""}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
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
                : branch
                ? "حفظ التعديلات"
                : "إضافة الفرع"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
