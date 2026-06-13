import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MarketplaceRequest, mockVehicles } from "@/data/mockData";
import { toast } from "sonner";

interface OfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: MarketplaceRequest | null;
  onSubmit: (
    offerId: string,
    vehicleId: string,
    price: number,
    message: string
  ) => void;
}

export const OfferDialog = ({
  open,
  onOpenChange,
  request,
  onSubmit,
}: OfferDialogProps) => {
  const [vehicleId, setVehicleId] = useState("");
  const [price, setPrice] = useState(request?.proposedPrice || 0);
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !vehicleId) return;

    const offerId = `offer-${Date.now()}`;
    onSubmit(offerId, vehicleId, price, message);
    toast.success("تم إرسال العرض بنجاح");
    onOpenChange(false);
    setVehicleId("");
    setMessage("");
  };

  // Filter vehicles matching the request category and available
  const availableVehicles = mockVehicles.filter(
    (v) =>
      v.category === request?.vehicleCategory &&
      v.status === "available" &&
      v.availableForSharing
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>تقديم عرض</DialogTitle>
          <DialogDescription>
            الطلب من {request?.requestingTenantName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-muted rounded-lg space-y-1">
            <p className="text-sm text-muted-foreground">المطلوب</p>
            <p className="font-medium">{request?.vehicleCategory}</p>
            <p className="text-sm">
              من{" "}
              {request?.startDate &&
                new Date(request.startDate).toLocaleDateString("en-US")}{" "}
              إلى{" "}
              {request?.endDate &&
                new Date(request.endDate).toLocaleDateString("en-US")}
            </p>
            <p className="text-sm">
              السعر المقترح:{" "}
              <span className="font-bold">
                {request?.proposedPrice.toLocaleString()} ريال
              </span>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vehicle">اختر السيارة *</Label>
            <Select value={vehicleId} onValueChange={setVehicleId} required>
              <SelectTrigger>
                <SelectValue placeholder="اختر السيارة" />
              </SelectTrigger>
              <SelectContent>
                {availableVehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.brand} {vehicle.model} - {vehicle.plateNumber} (
                    {vehicle.year})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {availableVehicles.length === 0 && (
              <p className="text-sm text-muted-foreground">
                لا توجد سيارات متاحة من هذه الفئة حالياً
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">السعر المقترح (ريال) *</Label>
            <Input
              id="price"
              type="number"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">رسالة للمكتب الطالب</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="وصف حالة السيارة أو أي معلومات إضافية..."
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={!vehicleId || availableVehicles.length === 0}
            >
              إرسال العرض
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
