"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Calendar as CalendarIcon,
  Pencil,
  Trash2,
  RotateCcw,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { BookingDialog } from "@/components/bookings/BookingDialog";
import { CheckoutDialog } from "@/components/bookings/CheckInDialog";
import { CheckOutDialog } from "@/components/bookings/CheckOutDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createBooking,
  updateBooking,
  deleteBooking,
  checkoutBooking,
  checkinBooking,
  restoreBooking,
} from "@/actions/booking-actions";
import { exportBookingToPDF } from "@/lib/pdf-utils";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  active: "bg-green-500/10 text-green-700 dark:text-green-400",
  completed: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const statusLabels = {
  pending: "لاحقاً",
  active: "نشط",
  completed: "مكتمل",
  cancelled: "ملغي",
};

interface Booking {
  _id: string;
  bookingNumber: string;
  vehicleId: any;
  customerId: any;
  startDate: Date | string;
  endDate: Date | string;
  totalAmount: number;
  status: string;
}

interface BookingsClientProps {
  bookings: Booking[];
  stats: {
    total: number;
    active: number;
    pending: number;
    revenue: number;
  };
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
}

export function BookingsClient({
  bookings: initialBookings,
  stats,
  vehicles,
  customers,
}: BookingsClientProps) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkOutOpen, setCheckOutOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const handleSave = async (bookingData: any) => {
    setIsLoading(true);
    try {
      // Extract imageFiles from bookingData
      const imageFiles = bookingData.imageFiles || [];
      const { imageFiles: _, ...dataWithoutFiles } = bookingData;

      let result: { success: boolean; message: string; data?: any };
      if (selectedBooking) {
        result = await updateBooking(selectedBooking._id, {
          ...dataWithoutFiles,
          imageFiles,
        });
        if (result.success && result.data) {
          // Update the booking in state
          setBookings((prev) =>
            prev.map((b) =>
              b._id === selectedBooking._id
                ? JSON.parse(JSON.stringify(result.data))
                : b
            )
          );
        }
      } else {
        result = await createBooking({
          ...dataWithoutFiles,
          imageFiles,
        });
        if (result.success && result.data) {
          // Add new booking to state
          setBookings((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedBooking(null);
      } else {
        toast.error(result.message);
        // Keep modal open on error
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحفظ");
      // Keep modal open on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async (data: any) => {
    if (!selectedBooking) return;

    try {
      const result = await checkoutBooking(selectedBooking._id, data);
      if (result.success && result.data) {
        // Update the booking in state
        setBookings((prev) =>
          prev.map((b) =>
            b._id === selectedBooking._id
              ? JSON.parse(JSON.stringify(result.data))
              : b
          )
        );
        toast.success(result.message);
        setCheckOutOpen(false);
        setSelectedBooking(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء التسليم");
    }
  };

  const handleCheckout = async (data: any) => {
    if (!selectedBooking) return;

    try {
      // Extract imageFiles and endVideoFile from data
      const imageFiles = data.imageFiles || [];
      const endVideoFile = data.endVideoFile;
      const { imageFiles: _, endVideoFile: __, ...dataWithoutFiles } = data;

      const result = await checkinBooking(selectedBooking._id, {
        ...dataWithoutFiles,
        imageFiles,
        endVideoFile,
      });
      if (result.success && result.data) {
        // Update the booking in state
        setBookings((prev) =>
          prev.map((b) =>
            b._id === selectedBooking._id
              ? JSON.parse(JSON.stringify(result.data))
              : b
          )
        );
        toast.success(result.message);
        setCheckoutOpen(false);
        setSelectedBooking(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الاستلام");
    }
  };

  const handleDelete = async () => {
    if (!selectedBooking) return;

    try {
      const result = await deleteBooking(selectedBooking._id);
      if (result.success) {
        // update booking in state
        setBookings((prev) =>
          prev.map((b) =>
            b._id === selectedBooking._id ? { ...b, status: "cancelled" } : b
          )
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedBooking(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (bookingId: string) => {
    try {
      const result = await restoreBooking(bookingId);
      if (result.success && result.data) {
        // Update the booking in state
        setBookings((prev) =>
          prev.map((b) =>
            b._id === bookingId ? JSON.parse(JSON.stringify(result.data)) : b
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الاستعادة");
    }
  };

  const getVehicleName = (vehicle: any) => {
    if (!vehicle) return "غير محدد";
    if (typeof vehicle === "object") {
      return `${vehicle.brand || ""} ${vehicle.model || ""}`.trim();
    }
    return vehicle;
  };

  const getCustomerName = (customer: any) => {
    if (!customer) return "غير محدد";
    if (typeof customer === "object") {
      return customer.name || "غير محدد";
    }
    return customer;
  };

  const getCustomerPhone = (customer: any) => {
    if (!customer) return "-";
    if (typeof customer === "object") {
      return customer.phone || "-";
    }
    return "-";
  };

  const getCustomerLicenseNumber = (customer: any) => {
    if (!customer) return "-";
    if (typeof customer === "object") {
      return customer.licenseNumber || "-";
    }
    return "-";
  };

  const getCustomerIdNumber = (customer: any) => {
    if (!customer) return "-";
    if (typeof customer === "object") {
      return customer.idNumber || "-";
    }
    return "-";
  };

  const getCustomerAddress = (customer: any) => {
    if (!customer) return "-";
    if (typeof customer === "object") {
      return customer.address || "-";
    }
    return "-";
  };

  const handleExportPDF = async (booking: Booking) => {
    try {
      await exportBookingToPDF({
        booking: booking as any,
        getCustomerName,
        getCustomerPhone,
        getCustomerLicenseNumber,
        getCustomerIdNumber,
        getCustomerAddress,
        getVehicleName,
        getVehiclePlateNumber: (vehicle: any) => {
          if (!vehicle) return "-";
          if (typeof vehicle === "object") {
            return vehicle.plateNumber || "-";
          }
          return "-";
        },
        getVehicleModel: (vehicle: any) => {
          if (!vehicle) return "-";
          if (typeof vehicle === "object") {
            return vehicle.model || "-";
          }
          return "-";
        },
        getVehicleColor: (vehicle: any) => {
          if (!vehicle) return "-";
          if (typeof vehicle === "object") {
            return vehicle.color || "-";
          }
          return "-";
        },
        getVehicleCategory: (vehicle: any) => {
          if (!vehicle) return "-";
          if (typeof vehicle === "object") {
            return vehicle.category || "-";
          }
          return "-";
        },
      });
      toast.success("تم تصدير الحجز بنجاح");
    } catch (error: any) {
      console.error("Error exporting booking:", error);
      const errorMessage = error?.message || "حدث خطأ أثناء تصدير الحجز";
      toast.error(errorMessage);
    }
  };

  // Calendar helper functions
  const getBookingsForDate = (
    date: Date
  ): { booking: Booking; type: "start" | "end" }[] => {
    const dateStr = date.toISOString().split("T")[0];
    const result: { booking: Booking; type: "start" | "end" }[] = [];

    bookings.forEach((booking) => {
      const startDate = new Date(booking.startDate);
      const endDate = new Date(booking.endDate);
      const checkDate = new Date(dateStr);

      checkDate.setHours(0, 0, 0, 0);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);

      // Show booking only on start date and end date
      if (checkDate.getTime() === startDate.getTime()) {
        result.push({ booking, type: "start" });
      }
      if (
        checkDate.getTime() === endDate.getTime() &&
        startDate.getTime() !== endDate.getTime()
      ) {
        result.push({ booking, type: "end" });
      }
    });

    return result;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    // Convert to Arabic week (Saturday = 0, Sunday = 1, ..., Friday = 6)
    const jsDay = firstDay.getDay(); // 0 = Sunday, 6 = Saturday
    const startingDayOfWeek = jsDay === 6 ? 0 : jsDay + 1;

    return { firstDay, lastDay, daysInMonth, startingDayOfWeek };
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentMonth((prev) => {
      const newDate = new Date(prev);
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      case "completed":
        return "bg-blue-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const monthNames = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ];

  const weekDays = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة الحجوزات</h1>
            <p className="text-muted-foreground">متابعة الحجوزات والعقود</p>
          </div>
          <Button
            onClick={() => {
              setSelectedBooking(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            حجز جديد
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الحجوزات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                حجوزات نشطة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.active}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                معلقة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pending}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                الإيرادات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.revenue.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bookings Table */}
        <Card>
          <CardHeader>
            <CardTitle>الحجوزات الحالية</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الحجز</TableHead>
                  <TableHead>العميل</TableHead>
                  <TableHead>السيارة</TableHead>
                  <TableHead>تاريخ البداية</TableHead>
                  <TableHead>تاريخ النهاية</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>إجراءات</TableHead>
                  <TableHead>عمليات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking._id}>
                    <TableCell className="font-mono">
                      #{booking.bookingNumber}
                    </TableCell>
                    <TableCell>{getCustomerName(booking.customerId)}</TableCell>
                    <TableCell>
                      {getVehicleName(booking.vehicleId)}
                      {booking.vehicleId?.plateNumber && (
                        <div className="text-sm text-muted-foreground">
                          {booking.vehicleId.plateNumber}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(booking.startDate).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell>
                      {new Date(booking.endDate).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell>
                      {booking.totalAmount.toLocaleString()} ريال
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          statusColors[
                            booking.status as keyof typeof statusColors
                          ]
                        }
                      >
                        {
                          statusLabels[
                            booking.status as keyof typeof statusLabels
                          ]
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {booking.status === "pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setDialogOpen(true);
                            }}
                            title="تعديل"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleExportPDF(booking)}
                          title="تصدير PDF"
                        >
                          <FileText className="h-4 w-4 text-blue-600" />
                        </Button>
                        {booking.status === "cancelled" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRestore(booking._id)}
                            title="استعادة الحجز"
                          >
                            <RotateCcw className="h-4 w-4 text-green-600" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setDeleteOpen(true);
                            }}
                            title="حذف"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {booking.status === "active" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setCheckoutOpen(true);
                            }}
                          >
                            استلام (Checkout)
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Calendar View */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>تقويم الحجوزات</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={goToToday}>
                  اليوم
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateMonth("prev")}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateMonth("next")}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="text-lg font-semibold text-center mt-2">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Week Days Header */}
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm font-semibold text-muted-foreground p-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {(() => {
                  const { daysInMonth, startingDayOfWeek } =
                    getDaysInMonth(currentMonth);
                  const days: (Date | null)[] = [];

                  // Add empty cells for days before the first day of the month
                  for (let i = 0; i < startingDayOfWeek; i++) {
                    days.push(null);
                  }

                  // Add all days of the month
                  for (let day = 1; day <= daysInMonth; day++) {
                    days.push(
                      new Date(
                        currentMonth.getFullYear(),
                        currentMonth.getMonth(),
                        day
                      )
                    );
                  }

                  return days.map((date, index) => {
                    if (!date) {
                      return <div key={`empty-${index}`} className="h-20" />;
                    }

                    const dayBookings = getBookingsForDate(date);
                    const isSelected =
                      selectedDate &&
                      date.getDate() === selectedDate.getDate() &&
                      date.getMonth() === selectedDate.getMonth() &&
                      date.getFullYear() === selectedDate.getFullYear();
                    const isTodayDate = isToday(date);

                    return (
                      <div
                        key={date.toISOString()}
                        className={`h-20 border rounded-lg p-1 cursor-pointer transition-all hover:bg-accent ${
                          isSelected ? "ring-2 ring-primary" : ""
                        } ${isTodayDate ? "bg-primary/10" : ""}`}
                        onClick={() => setSelectedDate(date)}
                      >
                        <div
                          className={`text-sm font-medium mb-1 ${
                            isTodayDate ? "text-primary font-bold" : ""
                          }`}
                        >
                          {date.getDate()}
                        </div>
                        <div className="space-y-0.5 overflow-hidden">
                          {dayBookings.slice(0, 3).map(({ booking, type }) => (
                            <div
                              key={`${booking._id}-${type}`}
                              className={`text-xs px-1 py-0.5 rounded truncate text-white flex items-center gap-1 ${
                                type === "start"
                                  ? "bg-emerald-500"
                                  : "bg-rose-500"
                              }`}
                              title={`${
                                type === "start" ? "🚀 بداية" : "🏁 نهاية"
                              }: ${getCustomerName(
                                booking.customerId
                              )} - ${getVehicleName(booking.vehicleId)}`}
                            >
                              <span>{type === "start" ? "▶" : "◼"}</span>
                              {getCustomerName(booking.customerId).slice(0, 6)}
                            </div>
                          ))}
                          {dayBookings.length > 3 && (
                            <div className="text-xs text-muted-foreground px-1">
                              +{dayBookings.length - 3} أكثر
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Selected Date Bookings */}
              {selectedDate && (
                <div className="mt-4 p-4 border rounded-lg bg-muted/50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">
                      الحجوزات في{" "}
                      {selectedDate.toLocaleDateString("en-US-u-ca-gregory", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedDate(null)}
                    >
                      ✕
                    </Button>
                  </div>
                  {getBookingsForDate(selectedDate).length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">
                      لا توجد حجوزات تبدأ أو تنتهي في هذا التاريخ
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {getBookingsForDate(selectedDate).map(
                        ({ booking, type }) => (
                          <div
                            key={`${booking._id}-${type}`}
                            className="p-3 bg-background rounded-lg border flex items-center justify-between hover:bg-accent cursor-pointer transition-colors"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setDialogOpen(true);
                            }}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge
                                  className={
                                    type === "start"
                                      ? "bg-green-500 text-white"
                                      : "bg-red-500 text-white"
                                  }
                                >
                                  {type === "start"
                                    ? "🚀 بداية الحجز"
                                    : "🏁 نهاية الحجز"}
                                </Badge>
                                <span className="font-mono text-sm text-muted-foreground">
                                  #{booking.bookingNumber}
                                </span>
                                <Badge
                                  className={
                                    statusColors[
                                      booking.status as keyof typeof statusColors
                                    ]
                                  }
                                >
                                  {
                                    statusLabels[
                                      booking.status as keyof typeof statusLabels
                                    ]
                                  }
                                </Badge>
                              </div>
                              <div className="text-sm font-medium">
                                {getCustomerName(booking.customerId)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {getVehicleName(booking.vehicleId)}
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                {new Date(booking.startDate).toLocaleDateString(
                                  "en-US-u-ca-gregory"
                                )}{" "}
                                -{" "}
                                {new Date(booking.endDate).toLocaleDateString(
                                  "en-US-u-ca-gregory"
                                )}
                              </div>
                            </div>
                            <div className="text-left">
                              <div className="font-semibold">
                                {booking.totalAmount.toLocaleString()} ريال
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-emerald-500"></div>
                  <span className="text-xs">▶ بداية الحجز</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-rose-500"></div>
                  <span className="text-xs">◼ نهاية الحجز</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BookingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        booking={selectedBooking}
        onSave={handleSave}
        vehicles={vehicles}
        customers={customers}
        isLoading={isLoading}
      />

      <CheckOutDialog
        open={checkOutOpen}
        onOpenChange={setCheckOutOpen}
        booking={selectedBooking}
        onComplete={handleCheckOut}
      />

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        booking={selectedBooking}
        onComplete={handleCheckout}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف الحجز"
        description="هل أنت متأكد من حذف هذا الحجز؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
