"use client";

import { useState, useEffect, useRef } from "react";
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
import { Upload, X, Eye } from "lucide-react";
import { toast } from "sonner";
import { SignatureCanvas } from "./SignatureCanvas";

interface Customer {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  idNumber?: string;
  licenseNumber?: string;
  address?: string;
  blacklisted?: boolean;
  notes?: string;
  isCitizen?: boolean;
  idImage?: string;
  licenseImage?: string;
  passportImage?: string;
  signature?: string;
}

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
  onSave: (customer: Partial<Customer>) => void;
  isLoading?: boolean;
}

const getDefaultFormData = (): Partial<Customer> => ({
  name: "",
  email: "",
  phone: "",
  idNumber: "",
  licenseNumber: "",
  address: "",
  blacklisted: false,
  notes: "",
  isCitizen: true,
  idImage: "",
  licenseImage: "",
  passportImage: "",
  signature: "",
});

export const CustomerDialog = ({
  open,
  onOpenChange,
  customer,
  onSave,
  isLoading = false,
}: CustomerDialogProps) => {
  const [formData, setFormData] = useState<Partial<Customer>>(
    getDefaultFormData()
  );
  const [idImageFile, setIdImageFile] = useState<File | null>(null);
  const [licenseImageFile, setLicenseImageFile] = useState<File | null>(null);
  const [passportImageFile, setPassportImageFile] = useState<File | null>(null);
  const idImageInputRef = useRef<HTMLInputElement>(null);
  const licenseImageInputRef = useRef<HTMLInputElement>(null);
  const passportImageInputRef = useRef<HTMLInputElement>(null);

  // Update form data when customer prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (customer) {
        // Determine if citizen based on whether idNumber exists
        const isCitizen = !!customer.idNumber;
        const customerData = {
          name: customer.name || "",
          email: customer.email || "",
          phone: customer.phone || "",
          idNumber: customer.idNumber || "",
          licenseNumber: customer.licenseNumber || "",
          address: customer.address || "",
          blacklisted: customer.blacklisted || false,
          notes: customer.notes || "",
          isCitizen,
          idImage: customer.idImage || "",
          licenseImage: customer.licenseImage || "",
          passportImage: customer.passportImage || "",
          signature: customer.signature || "",
        };
        setFormData(customerData);
      } else {
        setFormData(getDefaultFormData());
      }
    }
  }, [customer, open]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
      setIdImageFile(null);
      setLicenseImageFile(null);
      setPassportImageFile(null);
    }
  }, [open]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fileType: "idImage" | "licenseImage" | "passportImage"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("نوع الملف غير مدعوم. يرجى اختيار صورة (JPG, PNG, WebP)");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الملف كبير جداً. الحد الأقصى 5 ميجابايت");
      return;
    }

    // Store file for upload during save
    if (fileType === "idImage") {
      setIdImageFile(file);
      // Show preview
      setFormData((prev) => ({
        ...prev,
        idImage: URL.createObjectURL(file),
      }));
    } else if (fileType === "licenseImage") {
      setLicenseImageFile(file);
      setFormData((prev) => ({
        ...prev,
        licenseImage: URL.createObjectURL(file),
      }));
    } else if (fileType === "passportImage") {
      setPassportImageFile(file);
      setFormData((prev) => ({
        ...prev,
        passportImage: URL.createObjectURL(file),
      }));
    }
    // Reset input
    e.target.value = "";
  };

  const removeImage = (
    fileType: "idImage" | "licenseImage" | "passportImage"
  ) => {
    if (fileType === "idImage") {
      setIdImageFile(null);
      setFormData((prev) => ({
        ...prev,
        idImage: customer?.idImage || "",
      }));
    } else if (fileType === "licenseImage") {
      setLicenseImageFile(null);
      setFormData((prev) => ({
        ...prev,
        licenseImage: customer?.licenseImage || "",
      }));
    } else if (fileType === "passportImage") {
      setPassportImageFile(null);
      setFormData((prev) => ({
        ...prev,
        passportImage: customer?.passportImage || "",
      }));
    }
    toast.success("تم حذف الصورة");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Validation
    if (!formData.name || !formData.phone) {
      toast.error("الرجاء إدخال الاسم ورقم الهاتف");
      return;
    }

    if (formData.isCitizen) {
      if (!formData.idNumber) {
        toast.error("الرجاء إدخال رقم الهوية للمواطن");
        return;
      }
    } else {
      if (!formData.passportImage) {
        toast.error("الرجاء رفع صورة جواز السفر لغير المواطن");
        return;
      }
    }

    // Pass files along with form data
    onSave({
      ...formData,
      idImageFile,
      licenseImageFile,
      passportImageFile,
    } as any);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {customer ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
          </DialogTitle>
          <DialogDescription>
            {customer ? "تحديث معلومات العميل" : "أدخل بيانات العميل الجديد"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">المعلومات الأساسية</h3>
            <div className="space-y-2">
              <Label htmlFor="name">الاسم الكامل *</Label>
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
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">رقم الجوال *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  required
                  placeholder="05xxxxxxxx"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">العنوان</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
            </div>
          </div>

          {/* Citizen/Non-Citizen Toggle */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="isCitizen">مواطن</Label>
              <p className="text-sm text-muted-foreground">
                {formData.isCitizen
                  ? "استخدم رقم الهوية وصورة الهوية"
                  : "استخدم صورة جواز السفر"}
              </p>
            </div>
            <Switch
              id="isCitizen"
              checked={formData.isCitizen}
              onCheckedChange={(checked) =>
                setFormData({
                  ...formData,
                  isCitizen: checked,
                  // Clear opposite fields when switching
                  idNumber: checked ? formData.idNumber : "",
                  idImage: checked ? formData.idImage : "",
                  passportImage: checked ? "" : formData.passportImage,
                })
              }
            />
          </div>

          {/* ID/Passport Section */}
          {formData.isCitizen ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">معلومات الهوية</h3>
              <div className="space-y-2">
                <Label htmlFor="idNumber">رقم الهوية *</Label>
                <Input
                  id="idNumber"
                  value={formData.idNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, idNumber: e.target.value })
                  }
                  required={formData.isCitizen}
                />
              </div>

              <div className="space-y-2">
                <Label>صورة الهوية</Label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      ref={idImageInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={(e) => handleFileChange(e, "idImage")}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => idImageInputRef.current?.click()}
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 ml-2" />
                      {formData.idImage || idImageFile
                        ? "تغيير الصورة"
                        : "رفع صورة الهوية"}
                    </Button>
                  </div>
                  {formData.idImage && (
                    <div className="relative">
                      <img
                        src={formData.idImage}
                        alt="ID"
                        className="h-20 w-20 object-cover rounded border"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute -top-2 -right-2 h-6 w-6 p-0"
                        onClick={() => removeImage("idImage")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">معلومات جواز السفر</h3>
              <div className="space-y-2">
                <Label>صورة جواز السفر *</Label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      ref={passportImageInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={(e) => handleFileChange(e, "passportImage")}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => passportImageInputRef.current?.click()}
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 ml-2" />
                      {formData.passportImage || passportImageFile
                        ? "تغيير الصورة"
                        : "رفع صورة جواز السفر"}
                    </Button>
                  </div>
                  {formData.passportImage && (
                    <div className="relative">
                      <img
                        src={formData.passportImage}
                        alt="Passport"
                        className="h-20 w-20 object-cover rounded border"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute -top-2 -right-2 h-6 w-6 p-0"
                        onClick={() => removeImage("passportImage")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* License Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">معلومات الرخصة</h3>
            <div className="space-y-2">
              <Label htmlFor="licenseNumber">رقم الرخصة</Label>
              <Input
                id="licenseNumber"
                value={formData.licenseNumber}
                onChange={(e) =>
                  setFormData({ ...formData, licenseNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>صورة الرخصة</Label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    ref={licenseImageInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={(e) => handleFileChange(e, "licenseImage")}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => licenseImageInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="h-4 w-4 ml-2" />
                    {formData.licenseImage || licenseImageFile
                      ? "تغيير الصورة"
                      : "رفع صورة الرخصة"}
                  </Button>
                </div>
                {formData.licenseImage && (
                  <div className="relative">
                    <img
                      src={formData.licenseImage}
                      alt="License"
                      className="h-20 w-20 object-cover rounded border"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 p-0"
                      onClick={() => removeImage("licenseImage")}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Signature Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">التوقيع</h3>
            <SignatureCanvas
              value={formData.signature}
              onChange={(signature) => setFormData({ ...formData, signature })}
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={3}
            />
          </div>

          {/* Blacklist */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="blacklist">إضافة للقائمة السوداء</Label>
              <p className="text-sm text-muted-foreground">
                منع هذا العميل من التأجير
              </p>
            </div>
            <Switch
              id="blacklist"
              checked={formData.blacklisted}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, blacklisted: checked })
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
                : customer
                ? "حفظ التعديلات"
                : "إضافة العميل"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
