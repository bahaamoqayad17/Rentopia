"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Pencil, Trash2, Search, Users, DollarSign } from "lucide-react";
import { EmployeeDialog } from "@/components/employees/EmployeeDialog";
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
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "@/actions/employee-actions";

const departmentLabels = {
  operations: "العمليات",
  maintenance: "الصيانة",
  sales: "المبيعات",
  admin: "الإدارة",
  finance: "المالية",
};

const departmentColors = {
  operations: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  maintenance: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  sales: "bg-green-500/10 text-green-700 dark:text-green-400",
  admin: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  finance: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

const statusLabels = {
  active: "نشط",
  inactive: "غير نشط",
  on_leave: "في إجازة",
};

const statusColors = {
  active: "bg-green-500/10 text-green-700 dark:text-green-400",
  inactive: "bg-red-500/10 text-red-700 dark:text-red-400",
  on_leave: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
};

interface Employee {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  position?: string;
  department: string;
  salary?: number;
  status: string;
  branchId?: any;
}

interface EmployeesClientProps {
  employees: Employee[];
  stats: {
    total: number;
    active: number;
    inactive: number;
    onLeave: number;
    totalSalary: number;
  };
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
    address?: string;
  }>;
}

export function EmployeesClient({
  employees: initialEmployees,
  stats,
  branches,
}: EmployeesClientProps) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee.position?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSave = async (employeeData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any };
      if (selectedEmployee) {
        result = await updateEmployee(selectedEmployee._id, employeeData);
        if (result.success && result.data) {
          // Update the employee in state
          setEmployees((prev) =>
            prev.map((e) =>
              e._id === selectedEmployee._id
                ? JSON.parse(JSON.stringify(result.data))
                : e
            )
          );
        }
      } else {
        result = await createEmployee(employeeData);
        if (result.success && result.data) {
          // Add new employee to state
          setEmployees((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedEmployee(null);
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
    if (!selectedEmployee) return;

    try {
      const result = await deleteEmployee(selectedEmployee._id);
      if (result.success) {
        // Remove employee from state
        setEmployees((prev) =>
          prev.filter((e) => e._id !== selectedEmployee._id)
        );
        toast.success(result.message);
        setDeleteOpen(false);
        setSelectedEmployee(null);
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
            <h1 className="text-3xl font-bold">إدارة الموظفين</h1>
            <p className="text-muted-foreground">
              إدارة بيانات الموظفين والرواتب
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedEmployee(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة موظف جديد
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الموظفين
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
                غير نشطون
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.inactive}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                في إجازة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.onLeave}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الرواتب
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalSalary.toLocaleString()} ريال
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Employees Table */}
        <Card>
          <CardHeader>
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="بحث عن موظف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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
                  <TableHead>المنصب</TableHead>
                  <TableHead>القسم</TableHead>
                  <TableHead>الراتب</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.map((employee) => (
                  <TableRow key={employee._id}>
                    <TableCell className="font-medium">
                      {employee.name}
                    </TableCell>
                    <TableCell>{employee.email || "-"}</TableCell>
                    <TableCell>{employee.position || "-"}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          departmentColors[
                            employee.department as keyof typeof departmentColors
                          ] || departmentColors.operations
                        }
                      >
                        {
                          departmentLabels[
                            employee.department as keyof typeof departmentLabels
                          ]
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {employee.salary
                        ? `${employee.salary.toLocaleString()} ريال`
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          statusColors[
                            employee.status as keyof typeof statusColors
                          ] || statusColors.active
                        }
                      >
                        {
                          statusLabels[
                            employee.status as keyof typeof statusLabels
                          ]
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedEmployee(employee);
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

      <EmployeeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        employee={selectedEmployee as any}
        onSave={handleSave}
        branches={branches}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        title="حذف الموظف"
        description="هل أنت متأكد من حذف هذا الموظف؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </>
  );
}
