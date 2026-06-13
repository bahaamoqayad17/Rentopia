"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { CustomerDialog } from "@/components/customers/CustomerDialog";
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
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "@/actions/customer-actions";

interface Customer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  idNumber?: string;
  licenseNumber?: string;
  totalContracts?: number;
  totalSpent?: number;
  blacklisted: boolean;
  idImage?: string;
  licenseImage?: string;
  passportImage?: string;
  signature?: string;
}

interface CustomersClientProps {
  customers: Customer[];
  stats: {
    total: number;
    active: number;
    blacklisted: number;
    totalRevenue: number;
  };
}

export function CustomersClient({
  customers: initialCustomers,
  stats,
}: CustomersClientProps) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.includes(searchTerm) ||
      customer.email.includes(searchTerm) ||
      customer.phone.includes(searchTerm)
  );

  const handleSave = async (customerData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any };
      if (selectedCustomer) {
        result = await updateCustomer(selectedCustomer._id, customerData);
        if (result.success && result.data) {
          // Update the customer in state
          setCustomers((prev) =>
            prev.map((c) =>
              c._id === selectedCustomer._id
                ? JSON.parse(JSON.stringify(result.data))
                : c
            )
          );
        }
      } else {
        result = await createCustomer(customerData);
        if (result.success && result.data) {
          // Add new customer to state
          setCustomers((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedCustomer(null);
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

  const handleDelete = async () => {
    if (!selectedCustomer) return;

    try {
      const result = await deleteCustomer(selectedCustomer._id);
      if (result.success) {
        // Remove customer from state
        setCustomers((prev) =>
          prev.filter((c) => c._id !== selectedCustomer._id)
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedCustomer(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة العملاء</h1>
            <p className="text-muted-foreground">
              قاعدة بيانات العملاء والمستأجرين
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedCustomer(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة عميل جديد
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي العملاء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                نشطون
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
                القائمة السوداء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.blacklisted}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الإيرادات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalRevenue.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Customers Table */}
        <Card>
          <CardHeader>
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="بحث عن عميل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>رقم الجوال</TableHead>
                  <TableHead>رقم الهوية</TableHead>
                  <TableHead>عدد العقود</TableHead>
                  <TableHead>إجمالي الإنفاق</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer._id}>
                    <TableCell className="font-medium">
                      {customer.name}
                    </TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell className="font-mono">
                      {customer.phone}
                    </TableCell>
                    <TableCell className="font-mono">
                      {customer.idNumber}
                    </TableCell>
                    <TableCell>{customer.totalContracts || 0}</TableCell>
                    <TableCell>
                      {(customer.totalSpent || 0).toLocaleString()} ريال
                    </TableCell>
                    <TableCell>
                      {customer.blacklisted ? (
                        <Badge className="bg-red-500/10 text-red-700 dark:text-red-400">
                          محظور
                        </Badge>
                      ) : (
                        <Badge className="bg-green-500/10 text-green-700 dark:text-green-400">
                          نشط
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedCustomer(customer);
                            setDeleteOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <CustomerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        customer={selectedCustomer as any}
        onSave={handleSave}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف العميل"
        description="هل أنت متأكد من حذف هذا العميل؟ سيتم حذف جميع السجلات المرتبطة به."
      />
    </>
  );
}
