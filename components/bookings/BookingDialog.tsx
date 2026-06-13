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
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Upload, X, Video } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/fleet/ImageUpload";
import { DateTimePickerComponent } from "@/components/ui/datetime-picker";

interface BookingData {
  _id?: string;
  id?: string;
  vehicleId?: any;
  customerId?: any;
  startDate?: Date | string;
  endDate?: Date | string;
  totalAmount?: number;
  deposit?: number;
  status?: string;
  notes?: string;
  checkoutNotes?: string;
  bookingNumber?: string;
  images?: string[];
  startImages?: string[];
  startMileage?: number;
  startFuel?: number;
  startVideo?: string;
  paymentMethod?: "cash" | "visa" | "electronic";
  imageFiles?: File[];
  startVideoFile?: File;
}

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking?: BookingData | null;
  onSave: (booking: Partial<BookingData>) => void;
  vehicles: Array<{
    _id: string;
    brand: string;
    model: string;
    plateNumber: string;
    status: string;
    dailyRate: number;
    weeklyRate?: number;
    monthlyRate?: number;
  }>;
  customers: Array<{
    _id: string;
    name: string;
    phone: string;
  }>;
  isLoading?: boolean;
}

// Helper function to calculate status based on dates
const calculateStatus = (startDate: string, endDate: string): string => {
  if (!startDate || !endDate) return "pending";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  // If end date has passed, it's completed
  if (end < today) {
    return "completed";
  }

  // If start date is today or in the past and end date hasn't passed, it's active
  if (start <= today && end >= today) {
    return "active";
  }

  // If start date is in the future, it's pending
  return "pending";
};

const getDefaultFormData = (): Partial<BookingData> => ({
  vehicleId: "",
  customerId: "",
  startDate: "",
  endDate: "",
  totalAmount: 0,
  deposit: 500,
  status: "pending",
  notes: "",
  startMileage: 0,
  startFuel: 100,
  paymentMethod: "cash",
  startImages: [],
});

// Helper function to format date for datetime-local input (YYYY-MM-DDTHH:mm)
const formatDateForInput = (date: Date | string | undefined): string => {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";
  // Format as YYYY-MM-DDTHH:mm for datetime-local input
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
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

export const BookingDialog = ({
  open,
  onOpenChange,
  booking,
  onSave,
  vehicles,
  customers,
  isLoading = false,
}: BookingDialogProps) => {
  const [formData, setFormData] = useState<Partial<BookingData>>(
    getDefaultFormData()
  );
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [startImageFiles, setStartImageFiles] = useState<File[]>([]);
  const [startVideoFile, setStartVideoFile] = useState<File | null>(null);
  const startVideoInputRef = useRef<HTMLInputElement>(null);

  // Update form data when booking prop changes or dialog opens
  useEffect(() => {
    if (open) {
      if (booking) {
        // Convert vehicleId and customerId from objects to strings if needed
        const vehicleIdValue = extractId(booking.vehicleId);
        const customerIdValue = extractId(booking.customerId);

        // Format dates for datetime input
        const startDateValue = formatDateForInput(booking.startDate);
        const endDateValue = formatDateForInput(booking.endDate);

        // Get notes from checkoutNotes if notes is not available
        const notesValue =
          (booking as any).notes || (booking as any).checkoutNotes || "";

        // Get deposit value
        const depositValue = (booking as any).deposit || 500;

        const bookingData: Partial<BookingData> = {
          vehicleId: vehicleIdValue || "",
          customerId: customerIdValue || "",
          startDate: startDateValue || "",
          endDate: endDateValue || "",
          totalAmount: booking.totalAmount || 0,
          deposit: depositValue,
          status: booking.status || "pending",
          notes: notesValue,
          images: (booking as any).images || [],
          startMileage: booking.startMileage || 0,
          startFuel: booking.startFuel || 100,
          startImages: booking.startImages || [],
          startVideo: booking.startVideo || undefined,
          paymentMethod: booking.paymentMethod || "cash",
        };

        setFormData(bookingData);
        setImageFiles([]);
        setStartImageFiles([]);
        setStartVideoFile(null);
      } else {
        setFormData(getDefaultFormData());
        setStartImageFiles([]);
        setStartVideoFile(null);
      }
    }
  }, [open, booking?._id || booking?.id]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData(getDefaultFormData());
      setImageFiles([]);
      setStartImageFiles([]);
      setStartVideoFile(null);
    }
  }, [open]);

  // Handle start video upload
  const handleStartVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    setStartVideoFile(file);
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Calculate status automatically based on dates
    const calculatedStatus = calculateStatus(
      formData.startDate as string,
      formData.endDate as string
    );

    // Pass formData with files and calculated status
    onSave({
      ...formData,
      status: calculatedStatus,
      imageFiles,
      startImageFiles,
      startVideoFile: startVideoFile || undefined,
    } as any);
  };

  // Calculate price based on daily, weekly, and monthly rates
  const calculateAmount = (): number => {
    console.log("formData", formData);
    if (formData.vehicleId && formData.startDate && formData.endDate) {
      const vehicle = vehicles.find(
        (v) =>
          v._id === formData.vehicleId ||
          v._id?.toString() === formData.vehicleId
      );
      if (vehicle) {
        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);

        // Validate dates
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
          return formData.totalAmount || 0;
        }

        // Check if end date is before start date
        if (end < start) {
          return formData.totalAmount || 0;
        }

        const timeDiff = end.getTime() - start.getTime();
        const days = Math.max(1, Math.ceil(timeDiff / (1000 * 60 * 60 * 24))); // At least 1 day

        let totalPrice = 0;
        let remainingDays = days;

        // Calculate monthly charges (30 days = 1 month)
        if (vehicle.monthlyRate && remainingDays >= 30) {
          const months = Math.floor(remainingDays / 30);
          totalPrice += months * vehicle.monthlyRate;
          remainingDays = remainingDays % 30;
        }

        // Calculate weekly charges (7 days = 1 week)
        if (vehicle.weeklyRate && remainingDays >= 7) {
          const weeks = Math.floor(remainingDays / 7);
          totalPrice += weeks * vehicle.weeklyRate;
          remainingDays = remainingDays % 7;
        }

        // Calculate daily charges for remaining days
        totalPrice += remainingDays * vehicle.dailyRate;

        return totalPrice;
      }
    }
    return formData.totalAmount || 0;
  };

  // Auto-calculate when vehicle, startDate, or endDate changes
  useEffect(() => {
    if (formData.vehicleId && formData.startDate && formData.endDate) {
      const vehicle = vehicles.find(
        (v) =>
          v._id === formData.vehicleId ||
          v._id?.toString() === formData.vehicleId
      );
      if (vehicle) {
        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);

        // Validate dates
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
          return;
        }

        // Check if end date is before start date
        if (end < start) {
          return;
        }

        const timeDiff = end.getTime() - start.getTime();
        const days = Math.max(1, Math.ceil(timeDiff / (1000 * 60 * 60 * 24))); // At least 1 day

        let totalPrice = 0;
        let remainingDays = days;

        // Calculate monthly charges (30 days = 1 month)
        if (vehicle.monthlyRate && remainingDays >= 30) {
          const months = Math.floor(remainingDays / 30);
          totalPrice += months * vehicle.monthlyRate;
          remainingDays = remainingDays % 30;
        }

        // Calculate weekly charges (7 days = 1 week)
        if (vehicle.weeklyRate && remainingDays >= 7) {
          const weeks = Math.floor(remainingDays / 7);
          totalPrice += weeks * vehicle.weeklyRate;
          remainingDays = remainingDays % 7;
        }

        // Calculate daily charges for remaining days
        totalPrice += remainingDays * vehicle.dailyRate;

        // Update totalAmount (this will trigger on every change, but that's okay for auto-calculation)
        setFormData((prev) => {
          // Only update if significantly different (more than 0.01) to allow minor manual adjustments
          const currentAmount = prev.totalAmount || 0;
          if (Math.abs(currentAmount - totalPrice) > 0.01) {
            return { ...prev, totalAmount: totalPrice };
          }
          return prev;
        });
      }
    }
  }, [formData.vehicleId, formData.startDate, formData.endDate, vehicles]);

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => !isLoading && onOpenChange(open)}
    >
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        key={(booking as any)?._id || booking?.id || "new"}
      >
        <DialogHeader>
          <DialogTitle>{booking ? "تعديل الحجز" : "حجز جديد"}</DialogTitle>
          <DialogDescription>
            {booking ? "تعديل بيانات الحجز" : "إنشاء حجز جديد للعميل"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer">العميل *</Label>
              <Select
                value={formData.customerId}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, customerId: value }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر العميل" />
                </SelectTrigger>
                <SelectContent>
                  {customers.length === 0 ? (
                    <SelectItem value="" disabled>
                      لا يوجد عملاء متاحون
                    </SelectItem>
                  ) : (
                    customers.map((customer) => (
                      <SelectItem key={customer._id} value={customer._id}>
                        {customer.name} - {customer.phone}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicle">السيارة *</Label>
              <Select
                value={formData.vehicleId}
                onValueChange={(value) => {
                  setFormData((prev) => ({ ...prev, vehicleId: value }));
                }}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر السيارة" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.length === 0 ? (
                    <SelectItem value="" disabled>
                      لا توجد سيارات متاحة
                    </SelectItem>
                  ) : (
                    vehicles
                      .filter((v) => v.status === "available")
                      .map((vehicle) => (
                        <SelectItem key={vehicle._id} value={vehicle._id}>
                          {vehicle.brand} {vehicle.model} -{" "}
                          {vehicle.plateNumber}
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">تاريخ ووقت البداية *</Label>
              <DateTimePickerComponent
                value={formData.startDate}
                onStringChange={(value) => {
                  setFormData((prev) => ({
                    ...prev,
                    startDate: value,
                  }));
                }}
                placeholder="اختر تاريخ ووقت البداية"
                showTime={true}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">تاريخ ووقت النهاية *</Label>
              <DateTimePickerComponent
                value={formData.endDate}
                onStringChange={(value) => {
                  setFormData((prev) => ({
                    ...prev,
                    endDate: value,
                  }));
                }}
                placeholder="اختر تاريخ ووقت النهاية"
                showTime={true}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="totalAmount">المبلغ الإجمالي (ريال) *</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => {
                    const calculatedAmount = calculateAmount();
                    setFormData((prev) => ({
                      ...prev,
                      totalAmount: calculatedAmount,
                    }));
                  }}
                  title="إعادة حساب السعر"
                >
                  🔄 إعادة حساب
                </Button>
              </div>
              <NumberInput
                id="totalAmount"
                value={formData.totalAmount || 0}
                onChange={(value) => {
                  setFormData((prev) => ({ ...prev, totalAmount: value }));
                }}
                min={0}
                step={0.01}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground">
                يتم الحساب تلقائياً بناءً على المدة وأسعار السيارة. يمكنك تعديله
                يدوياً إذا لزم الأمر.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deposit">التأمين (ريال) *</Label>
              <NumberInput
                id="deposit"
                value={formData.deposit}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    deposit: value,
                  }))
                }
                min={0}
                placeholder="0"
              />
            </div>
          </div>

          {/* Check-in Data Section (only for new bookings) */}
          {!booking && (
            <>
              <div className="border-t pt-4 space-y-4">
                <h3 className="font-semibold">بيانات التسليم (Check-in)</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startMileage">قراءة العداد (كم) *</Label>
                    <NumberInput
                      id="startMileage"
                      value={formData.startMileage || 0}
                      onChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          startMileage: value,
                        }))
                      }
                      min={0}
                      placeholder="0"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="startFuel">مستوى الوقود (%) *</Label>
                    <NumberInput
                      id="startFuel"
                      value={formData.startFuel || 100}
                      onChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          startFuel: value,
                        }))
                      }
                      min={0}
                      max={100}
                      emptyValue={100}
                      placeholder="100"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>صور السيارة عند التسليم *</Label>
                  <ImageUpload
                    images={formData.startImages || []}
                    initialFiles={startImageFiles}
                    onChange={(imageItems) => {
                      const urls: string[] = [];
                      const files: File[] = [];

                      imageItems.forEach((item) => {
                        if (item instanceof File) {
                          files.push(item);
                        } else {
                          urls.push(item);
                        }
                      });

                      setFormData((prev) => ({ ...prev, startImages: urls }));
                      setStartImageFiles(files);
                    }}
                    vehicleId={
                      (booking as any)?._id?.toString() || (booking as any)?.id
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>فيديو السيارة عند التسليم</Label>
                  <div className="space-y-2">
                    <Input
                      ref={startVideoInputRef}
                      type="file"
                      accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
                      onChange={handleStartVideoUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => startVideoInputRef.current?.click()}
                      className="w-full"
                    >
                      <Video className="h-4 w-4 ml-2" />
                      {startVideoFile ? "تغيير الفيديو" : "رفع فيديو"}
                    </Button>
                    {startVideoFile && (
                      <div className="p-3 border rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Video className="h-5 w-5 text-muted-foreground" />
                          <span className="text-sm">{startVideoFile.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(startVideoFile.size / (1024 * 1024)).toFixed(2)}{" "}
                            MB)
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setStartVideoFile(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">طريقة الدفع *</Label>
              <Select
                value={formData.paymentMethod || "cash"}
                onValueChange={(value: "cash" | "visa" | "electronic") =>
                  setFormData((prev) => ({ ...prev, paymentMethod: value }))
                }
                required
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">نقدي</SelectItem>
                  <SelectItem value="visa">فيزا</SelectItem>
                  <SelectItem value="electronic">تحويل إلكتروني</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, notes: e.target.value }))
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
                : booking
                ? "حفظ التعديلات"
                : "إنشاء الحجز"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
