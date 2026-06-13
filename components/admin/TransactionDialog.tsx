"use client";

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
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";

interface Transaction {
  _id?: string;
  name?: string;
  type?: "income" | "expense";
  category?: string;
  amount?: number;
  date?: Date | string;
  description?: string;
  tenantId?: any;
}

interface TransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: Transaction | null;
  onSave: (transaction: Partial<Transaction>) => void;
  tenants: Array<{
    _id: string;
    name: string;
  }>;
  isLoading?: boolean;
}

const getDefaultFormData = (): Partial<Transaction> => ({
  name: "",
  type: "income",
  category: "",
  amount: 0,
  date: new Date().toISOString().split("T")[0],
  description: "",
  tenantId: "",
});

// Helper function to format date for date input (YYYY-MM-DD)
const formatDateForInput = (date: Date | string | undefined): string => {
  if (!date) return new Date().toISOString().split("T")[0];
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return new Date().toISOString().split("T")[0];
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Helper function to extract ID from object or string
const extractId = (value: any): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    return value._id?.toString() || value.toString() || "";
  }
  return "";
};

export const TransactionDialog = ({
  open,
  onOpenChange,
  transaction,
  onSave,
  tenants,
  isLoading = false,
}: TransactionDialogProps) => {
  const [formData, setFormData] = useState<Partial<Transaction>>(
    getDefaultFormData()
  );

  // Update form data when transaction prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (transaction) {
        const tenantIdValue = extractId(transaction.tenantId);
        const dateValue = formatDateForInput(transaction.date);

        const transactionData: Partial<Transaction> = {
          name: transaction.name || "",
          type: transaction.type || "income",
          category: transaction.category || "",
          amount: transaction.amount || 0,
          date: dateValue,
          description: transaction.description || "",
          tenantId: tenantIdValue || "",
        };

        setFormData(transactionData);
      } else {
        setFormData(getDefaultFormData());
      }
    }
  }, [transaction, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Validation
    if (!formData.name || !formData.category || !formData.amount || !formData.date) {
      return;
    }

    onSave(formData);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "تعديل المعاملة" : "إضافة معاملة جديدة"}
          </DialogTitle>
          <DialogDescription>
            {transaction
              ? "تعديل بيانات المعاملة"
              : "إضافة معاملة مالية جديدة (دخل أو مصروف)"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">الاسم *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">النوع *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: "income" | "expense") =>
                  setFormData({ ...formData, type: value })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">دخل</SelectItem>
                  <SelectItem value="expense">مصروف</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">الفئة *</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">المبلغ (ريال) *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                required
                min="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">التاريخ *</Label>
              <DatePicker
                value={formData.date}
                onStringChange={(dateString) =>
                  setFormData({ ...formData, date: dateString })
                }
                placeholder="اختر التاريخ"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tenantId">المكتب (اختياري)</Label>
              <Select
                value={formData.tenantId || ""}
                onValueChange={(value) =>
                  setFormData({ ...formData, tenantId: value || undefined })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر المكتب" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">لا يوجد</SelectItem>
                  {tenants.map((tenant) => (
                    <SelectItem key={tenant._id} value={tenant._id}>
                      {tenant.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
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
                : transaction
                ? "حفظ التعديلات"
                : "إضافة المعاملة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

