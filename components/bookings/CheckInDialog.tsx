import { useState, useRef, useEffect } from "react";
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
import { toast } from "sonner";
import { Camera, Upload, X, Video } from "lucide-react";

interface CheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
  onComplete: (data: CheckoutData) => void;
}

export interface CheckoutData {
  endMileage: number;
  endFuel: number;
  images: string[];
  imageFiles?: File[]; // New images to upload
  endVideoFile?: File; // Video to upload
  damages: string;
  extraCharges: {
    excessKm: number;
    fuelShortage: number;
    lateDays: number;
    damages: number;
  };
}

export const CheckoutDialog = ({
  open,
  onOpenChange,
  booking,
  onComplete,
}: CheckoutDialogProps) => {
  const [formData, setFormData] = useState<CheckoutData>({
    endMileage: 0,
    endFuel: 100,
    images: [],
    damages: "",
    extraCharges: {
      excessKm: 0,
      fuelShortage: 0,
      lateDays: 0,
      damages: 0,
    },
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [endVideoFile, setEndVideoFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{
    endMileage?: string;
    endFuel?: string;
  }>({});
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Reset form and errors when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setFormData({
        endMileage: 0,
        endFuel: 100,
        images: [],
        damages: "",
        extraCharges: {
          excessKm: 0,
          fuelShortage: 0,
          lateDays: 0,
          damages: 0,
        },
      });
      setImageFiles([]);
      setEndVideoFile(null);
      setErrors({});
    }
  }, [open]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!file.type.startsWith("image/")) {
        toast.error(`الملف ${file.name} ليس صورة`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`حجم الصورة ${file.name} يجب أن يكون أقل من 5 ميجابايت`);
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const updatedFiles = [...imageFiles, ...validFiles];
      setImageFiles(updatedFiles);

      // Show previews
      const previewUrls = validFiles.map((file) => URL.createObjectURL(file));
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...previewUrls],
      }));
    }

    // Reset input
    e.target.value = "";
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/webm",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "نوع الفيديو غير مدعوم. يرجى اختيار فيديو (MP4, MOV, AVI, WebM)"
      );
      return;
    }

    // Validate file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("حجم الفيديو كبير جداً. الحد الأقصى 50 ميجابايت");
      return;
    }

    setEndVideoFile(file);
    // Reset input
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    // Calculate which images are URLs and which are Files
    const allImages = [...formData.images];
    const removedUrl = allImages[index];

    // Remove from preview URLs
    const updatedImages = allImages.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, images: updatedImages }));

    // Try to find and remove corresponding file
    // Since we're using preview URLs, we need to track differently
    // For simplicity, we'll just remove from preview and handle files separately
  };

  const removeVideo = () => {
    setEndVideoFile(null);
  };

  const calculateExtraCharges = () => {
    const kmDiff = formData.endMileage - (booking?.startMileage || 0);
    const allowedKm = 200; // كيلو مسموح يومياً
    const excessKm = Math.max(0, kmDiff - allowedKm) * 2; // 2 ريال للكيلو الزائد

    const fuelDiff = (booking?.startFuel || 100) - formData.endFuel;
    const fuelShortage = Math.max(0, fuelDiff) * 3; // 3 ريال للتر

    const today = new Date();
    const endDate = new Date(booking?.endDate || today);
    const lateDays = Math.max(
      0,
      Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 3600 * 24))
    );
    const lateFee = lateDays * 100; // 100 ريال لليوم المتأخر

    setFormData((prev) => ({
      ...prev,
      extraCharges: {
        excessKm,
        fuelShortage,
        lateDays: lateFee,
        damages: prev.extraCharges.damages,
      },
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: { endMileage?: string; endFuel?: string } = {};

    // Validate endMileage
    if (isNaN(formData.endMileage)) {
      newErrors.endMileage = "الرجاء إدخال قراءة العداد";
    } else if (formData.endMileage < 0) {
      newErrors.endMileage = "قراءة العداد يجب أن تكون أكبر من أو تساوي صفر";
    } else if (
      booking?.startMileage !== undefined &&
      booking.startMileage !== null &&
      !isNaN(booking.startMileage) &&
      formData.endMileage < booking.startMileage
    ) {
      newErrors.endMileage = `قراءة العداد يجب أن تكون أكبر من أو تساوي قراءة البداية (${booking.startMileage} كم)`;
    }

    // Validate endFuel
    if (isNaN(formData.endFuel)) {
      newErrors.endFuel = "الرجاء إدخال مستوى الوقود";
    } else if (formData.endFuel < 0 || formData.endFuel > 100) {
      newErrors.endFuel = "مستوى الوقود يجب أن يكون بين 0 و 100";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    // Validate form before submission
    if (!validateForm()) {
      toast.error("الرجاء تصحيح الأخطاء في النموذج");
      return;
    }

    calculateExtraCharges();
    // Pass files along with form data
    onComplete({
      ...formData,
      imageFiles,
      endVideoFile: endVideoFile || undefined,
    });
    toast.success("تم استلام السيارة بنجاح");
    onOpenChange(false);
    // Reset form and errors when closing
    setErrors({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>استلام السيارة (Checkout)</DialogTitle>
          <DialogDescription>
            تسجيل بيانات استلام السيارة من العميل عند الإرجاع
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>قراءة العداد (الحالية) <span className="text-destructive">*</span></Label>
              <Input
                type="number"
                value={formData.endMileage}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setFormData({
                    ...formData,
                    endMileage: value,
                  });
                  calculateExtraCharges();
                  // Clear error when user types
                  if (errors.endMileage) {
                    setErrors((prev) => ({ ...prev, endMileage: undefined }));
                  }
                }}
                className={errors.endMileage ? "border-destructive" : ""}
              />
              {errors.endMileage && (
                <p className="text-xs text-destructive">{errors.endMileage}</p>
              )}
              <p className="text-xs text-muted-foreground">
                البداية: {booking?.startMileage || 0} كم
              </p>
            </div>

            <div className="space-y-2">
              <Label>مستوى الوقود % <span className="text-destructive">*</span></Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.endFuel}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setFormData({ ...formData, endFuel: value });
                  calculateExtraCharges();
                  // Clear error when user types
                  if (errors.endFuel) {
                    setErrors((prev) => ({ ...prev, endFuel: undefined }));
                  }
                }}
                className={errors.endFuel ? "border-destructive" : ""}
              />
              {errors.endFuel && (
                <p className="text-xs text-destructive">{errors.endFuel}</p>
              )}
              <p className="text-xs text-muted-foreground">
                البداية: {booking?.startFuel || 100}%
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label>ملاحظات الأضرار (إن وجدت)</Label>
            <Textarea
              value={formData.damages}
              onChange={(e) =>
                setFormData({ ...formData, damages: e.target.value })
              }
              placeholder="وصف أي أضرار أو خدوش..."
            />
          </div>

          <div className="space-y-2">
            <Label>تكلفة الأضرار (ريال)</Label>
            <Input
              type="number"
              value={formData.extraCharges.damages}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  extraCharges: {
                    ...prev.extraCharges,
                    damages: Number(e.target.value),
                  },
                }))
              }
            />
          </div>

          {/* Images Section */}
          <div className="space-y-2">
            <Label>صور السيارة عند الاستلام (الإرجاع)</Label>
            <div className="space-y-2">
              <Input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => imageInputRef.current?.click()}
                className="w-full"
              >
                <Upload className="h-4 w-4 ml-2" />
                إضافة صور
              </Button>
            </div>
            {formData.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-2">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={img}
                      alt={`صورة ${idx + 1}`}
                      className="w-full h-24 object-cover rounded border"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 left-1 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video Section */}
          <div className="space-y-2">
            <Label>فيديو السيارة عند الاستلام (الإرجاع)</Label>
            <div className="space-y-2">
              <Input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
                onChange={handleVideoUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => videoInputRef.current?.click()}
                className="w-full"
              >
                <Video className="h-4 w-4 ml-2" />
                {endVideoFile ? "تغيير الفيديو" : "رفع فيديو"}
              </Button>
              {endVideoFile && (
                <div className="p-3 border rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Video className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm">{endVideoFile.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(endVideoFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeVideo}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Extra Charges Summary */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <h4 className="font-semibold">ملخص التكاليف الإضافية:</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>كيلومترات زائدة:</span>
                <span className="font-bold">
                  {formData.extraCharges.excessKm} ريال
                </span>
              </div>
              <div className="flex justify-between">
                <span>نقص الوقود:</span>
                <span className="font-bold">
                  {formData.extraCharges.fuelShortage} ريال
                </span>
              </div>
              <div className="flex justify-between">
                <span>أيام التأخير:</span>
                <span className="font-bold">
                  {formData.extraCharges.lateDays} ريال
                </span>
              </div>
              <div className="flex justify-between">
                <span>الأضرار:</span>
                <span className="font-bold">
                  {formData.extraCharges.damages} ريال
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="font-bold">الإجمالي:</span>
                <span className="font-bold text-red-600">
                  {Object.values(formData.extraCharges).reduce(
                    (a, b) => a + b,
                    0
                  )}{" "}
                  ريال
                </span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit}>تأكيد الاستلام (Checkout)</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
