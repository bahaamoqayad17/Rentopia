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
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Vehicle } from "@/data/mockData";
import { ImageUpload } from "./ImageUpload";
import { toast } from "sonner";

interface VehicleBrand {
  Make: string;
  Models: string[];
}

interface VehicleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vehicle?: Vehicle | null;
  onSave: (vehicle: Partial<Vehicle>) => void;
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
    address?: string;
  }>;
  brands: VehicleBrand[];
  isLoading?: boolean;
}

const getDefaultFormData = (): Partial<Vehicle> => ({
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  color: "",
  plateNumber: "",
  vin: "",
  category: "",
  purchasePrice: 0,
  dailyRate: 0,
  weeklyRate: 0,
  monthlyRate: 0,
  mileage: 0,
  fuelLevel: 100,
  status: "available",
  images: [],
  branchId: "",
  availableForSharing: false,
});

export const VehicleDialog = ({
  open,
  onOpenChange,
  vehicle,
  onSave,
  branches,
  brands,
  isLoading = false,
}: VehicleDialogProps) => {
  const [formData, setFormData] = useState<Partial<Vehicle>>(
    getDefaultFormData()
  );
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  // Get available models based on selected brand
  const selectedBrandData = brands.find((b) => b.Make === formData.brand);
  const availableModels = (selectedBrandData?.Models || []).filter(
    (model) => model && model.trim() !== ""
  );

  // Get unique makes for brand dropdown, filter out empty values
  const makes = brands
    .map((b) => b.Make)
    .filter((make) => make && make.trim() !== "")
    .sort();

  // Check if current model exists in available models
  const currentModelExists =
    formData.model && availableModels.includes(formData.model);

  // If editing and model doesn't exist in current brand's models, include it in the list
  const modelsToShow =
    currentModelExists || !formData.model
      ? availableModels
      : formData.model
      ? [formData.model, ...availableModels].filter(
          (model) => model && model.trim() !== ""
        )
      : availableModels;

  // Update form data when vehicle prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (vehicle) {
        // Convert branchId from ObjectId or populated object to string if needed
        let branchIdValue = "";
        if (vehicle.branchId) {
          if (typeof vehicle.branchId === "string") {
            branchIdValue = vehicle.branchId;
          } else if (
            typeof vehicle.branchId === "object" &&
            vehicle.branchId !== null
          ) {
            // Handle populated branchId object or ObjectId
            branchIdValue =
              (vehicle.branchId as any)?._id?.toString() ||
              (vehicle.branchId as any)?.toString() ||
              "";
          }
        }

        const vehicleData = {
          ...vehicle,
          branchId: branchIdValue,
          // Ensure images array is properly set and is an array
          images: Array.isArray(vehicle.images) ? vehicle.images.filter(img => img && typeof img === 'string') : [],
        };
        setFormData(vehicleData);
        // Reset imageFiles when loading existing vehicle
        setImageFiles([]);
      } else {
        setFormData(getDefaultFormData());
        setImageFiles([]);
      }
    }
  }, [vehicle, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isLoading) return;

    // Validate required fields
    if (!formData.branchId) {
      toast.error("الرجاء اختيار الفرع");
      return;
    }

    if (
      !formData.brand ||
      !formData.model ||
      !formData.plateNumber ||
      !formData.vin ||
      !formData.dailyRate ||
      !formData.year
    ) {
      toast.error("الرجاء إدخال جميع الحقول المطلوبة");
      return;
    }

    // Pass formData with imageFiles separately
    onSave({ ...formData, imageFiles } as any);
  };

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
      setImageFiles([]);
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {vehicle ? "تعديل السيارة" : "إضافة سيارة جديدة"}
          </DialogTitle>
          <DialogDescription>
            {vehicle ? "تعديل بيانات السيارة" : "أدخل بيانات السيارة الجديدة"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">البيانات الأساسية</TabsTrigger>
              <TabsTrigger value="pricing">الأسعار</TabsTrigger>
              <TabsTrigger value="images">الصور</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand">الماركة *</Label>
                  <Select
                    value={formData.brand || ""}
                    onValueChange={(value) => {
                      // Reset model when brand changes
                      setFormData({ ...formData, brand: value, model: "" });
                    }}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الماركة" />
                    </SelectTrigger>
                    <SelectContent>
                      {makes
                        .filter((make) => make && make.trim() !== "")
                        .map((make) => (
                          <SelectItem key={make} value={make}>
                            {make}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">الموديل *</Label>
                  <Select
                    value={formData.model || ""}
                    onValueChange={(value) =>
                      setFormData({ ...formData, model: value })
                    }
                    disabled={!formData.brand || modelsToShow.length === 0}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          !formData.brand
                            ? "اختر الماركة أولاً"
                            : modelsToShow.length === 0
                            ? "لا توجد موديلات متاحة"
                            : "اختر الموديل"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {modelsToShow.length > 0 ? (
                        // Remove duplicates, filter empty values, and sort
                        Array.from(new Set(modelsToShow))
                          .filter((model) => model && model.trim() !== "")
                          .sort()
                          .map((model) => (
                            <SelectItem key={model} value={model}>
                              {model}
                            </SelectItem>
                          ))
                      ) : (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground text-center">
                          لا توجد موديلات متاحة
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">سنة الصنع *</Label>
                  <NumberInput
                    id="year"
                    value={formData.year}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        year: value,
                      })
                    }
                    min={1990}
                    max={new Date().getFullYear() + 1}
                    placeholder="2024"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="color">اللون *</Label>
                  <Input
                    id="color"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="plateNumber">رقم اللوحة *</Label>
                  <Input
                    id="plateNumber"
                    value={formData.plateNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, plateNumber: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vin">رقم الهيكل *</Label>
                  <Input
                    id="vin"
                    value={formData.vin}
                    onChange={(e) =>
                      setFormData({ ...formData, vin: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">الفئة *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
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
                <div className="space-y-2">
                  <Label htmlFor="branch">الفرع *</Label>
                  <Select
                    value={formData.branchId || ""}
                    onValueChange={(value) =>
                      setFormData({ ...formData, branchId: value })
                    }
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفرع" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.length === 0 ? (
                        <SelectItem value="" disabled>
                          لا توجد فروع متاحة
                        </SelectItem>
                      ) : (
                        branches.map((branch) => (
                          <SelectItem key={branch._id} value={branch._id}>
                            {branch.name}{" "}
                            {branch.city ? `- ${branch.city}` : ""}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">الحالة *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">متاحة</SelectItem>
                      <SelectItem value="rented">مؤجرة</SelectItem>
                      <SelectItem value="maintenance">صيانة</SelectItem>
                      <SelectItem value="cleaning">تنظيف</SelectItem>
                      <SelectItem value="damaged">معطلة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mileage">العداد (كم)</Label>
                  <NumberInput
                    id="mileage"
                    value={formData.mileage}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        mileage: value,
                      })
                    }
                    min={0}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label htmlFor="sharing">متاحة للمشاركة في السوق</Label>
                  <p className="text-sm text-muted-foreground">
                    السماح للمكاتب الأخرى باستئجار هذه السيارة
                  </p>
                </div>
                <Switch
                  id="sharing"
                  checked={formData.availableForSharing}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, availableForSharing: checked })
                  }
                />
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="purchasePrice">سعر الشراء (ريال) *</Label>
                <NumberInput
                  id="purchasePrice"
                  value={formData.purchasePrice}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      purchasePrice: value,
                    })
                  }
                  min={0}
                  placeholder="أدخل سعر شراء السيارة"
                />
                <p className="text-sm text-muted-foreground">
                  سعر شراء السيارة الأصلي (يستخدم في حساب العائد على الاستثمار)
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dailyRate">السعر اليومي (ريال) *</Label>
                  <NumberInput
                    id="dailyRate"
                    value={formData.dailyRate}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        dailyRate: value,
                      })
                    }
                    min={0}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weeklyRate">السعر الأسبوعي (ريال)</Label>
                  <NumberInput
                    id="weeklyRate"
                    value={formData.weeklyRate}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        weeklyRate: value,
                      })
                    }
                    min={0}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthlyRate">السعر الشهري (ريال)</Label>
                  <NumberInput
                    id="monthlyRate"
                    value={formData.monthlyRate}
                    onChange={(value) =>
                      setFormData({
                        ...formData,
                        monthlyRate: value,
                      })
                    }
                    min={0}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fuelLevel">مستوى الوقود %</Label>
                <NumberInput
                  id="fuelLevel"
                  value={formData.fuelLevel}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      fuelLevel: value,
                    })
                  }
                  min={0}
                  max={100}
                  placeholder="0"
                />
              </div>
            </TabsContent>

            <TabsContent value="images" className="pt-4">
              <ImageUpload
                images={formData.images || []}
                initialFiles={imageFiles}
                onChange={(imageItems) => {
                  // Separate URLs and Files
                  const urls: string[] = [];
                  const files: File[] = [];

                  imageItems.forEach((item) => {
                    if (item instanceof File) {
                      files.push(item);
                    } else {
                      urls.push(item);
                    }
                  });

                  setFormData({ ...formData, images: urls });
                  setImageFiles(files);
                }}
                vehicleId={
                  (vehicle as any)?._id?.toString() || (vehicle as any)?.id
                }
              />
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
              {isLoading
                ? "جاري الحفظ..."
                : vehicle
                ? "حفظ التعديلات"
                : "إضافة السيارة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
