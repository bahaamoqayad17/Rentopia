import { getBookings, getBookingStats } from "@/actions/booking-actions";
import { getVehicles } from "@/actions/vehicle-actions";
import { getCustomers } from "@/actions/customer-actions";
import { BookingsClient } from "./BookingsClient";

export default async function BookingsPage() {
  // Fetch data on the server
  const [bookingsResult, statsResult, vehiclesResult, customersResult] =
    await Promise.all([
      getBookings(),
      getBookingStats(),
      getVehicles(),
      getCustomers(),
    ]);

  // Handle errors
  if (!bookingsResult.success || !bookingsResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة الحجوزات</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const bookings = bookingsResult.data;
  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        active: 0,
        pending: 0,
        revenue: 0,
      }
    : {
        total: bookings.length,
        active: bookings.filter((b: any) => b.status === "active").length,
        pending: bookings.filter((b: any) => b.status === "pending").length,
        revenue: bookings.reduce(
          (sum: number, b: any) => sum + (b.totalAmount || 0),
          0
        ),
      };

  const vehicles =
    vehiclesResult.success && vehiclesResult.data
      ? vehiclesResult.data.map((v: any) => ({
          _id: v._id?.toString() || v._id,
          brand: v.brand,
          model: v.model,
          plateNumber: v.plateNumber,
          status: v.status,
          dailyRate: v.dailyRate,
          weeklyRate: v.weeklyRate,
          monthlyRate: v.monthlyRate,
        }))
      : [];

  const customers =
    customersResult.success && customersResult.data
      ? customersResult.data.map((c: any) => ({
          _id: c._id?.toString() || c._id,
          name: c.name,
          phone: c.phone,
        }))
      : [];

  // Pass data to client component
  return (
    <BookingsClient
      bookings={bookings as any}
      stats={stats}
      vehicles={vehicles}
      customers={customers}
    />
  );
}
