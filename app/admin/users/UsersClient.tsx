"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserDialog } from "@/components/users/UserDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import {
  UserPlus,
  Edit,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { createUser, updateUser, updateUserStatus, restoreUser } from "@/actions/user-actions";

const roleLabels: Record<string, string> = {
  admin: "مدير",
  owner: "مالك",
  manager: "مدير",
  operations: "عمليات",
  finance: "مالية",
  maintenance: "صيانة",
  employee: "موظف",
};

const roleColors: Record<string, string> = {
  admin: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  owner: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  manager: "bg-green-500/10 text-green-500 border-green-500/20",
  operations: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  finance: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  maintenance: "bg-red-500/10 text-red-500 border-red-500/20",
  employee: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  tenantId?: any;
}

interface UsersClientProps {
  users: User[];
  branches: Array<{
    _id: string;
    name: string;
    city?: string;
  }>;
  tenants: Array<{
    _id: string;
    name: string;
    email: string;
  }>;
}

export function UsersClient({ users: initialUsers, branches, tenants }: UsersClientProps) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (userData: any) => {
    setIsLoading(true);
    try {
      let result;
      if (selectedUser) {
        // Update existing user
        result = await updateUser(selectedUser._id, userData);
        if (result.success && result.data) {
          // Update the user in state
          setUsers((prev) =>
            prev.map((u) =>
              u._id === selectedUser._id
                ? JSON.parse(JSON.stringify(result.data))
                : u
            )
          );
        }
      } else {
        // Create new user
        result = await createUser(userData);
        if (result.success && result.data) {
          // Add new user to state
          setUsers((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedUser(null);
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
    if (!selectedUser) return;

    try {
      const result = await updateUserStatus(selectedUser._id, false);
      if (result.success && result.data) {
        // Update the user status in state
        setUsers((prev) =>
          prev.map((u) =>
            u._id === selectedUser._id
              ? JSON.parse(JSON.stringify(result.data))
              : u
          )
        );
        toast.success(result.message);
        setDeleteDialogOpen(false);
        setSelectedUser(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (userId: string) => {
    try {
      const result = await restoreUser(userId);
      if (result.success && result.data) {
        // Update the user in state
        setUsers((prev) =>
          prev.map((u) =>
            u._id === userId
              ? JSON.parse(JSON.stringify(result.data))
              : u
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

  const getTenantName = (tenant: any) => {
    if (!tenant) return "غير محدد";
    if (typeof tenant === "object") {
      return tenant.name || "غير محدد";
    }
    return tenant;
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة المستخدمين</h1>
            <p className="text-muted-foreground">
              إدارة جميع المستخدمين في النظام
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedUser(null);
              setDialogOpen(true);
            }}
          >
            <UserPlus className="ml-2 h-4 w-4" />
            إضافة مستخدم جديد
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>قائمة المستخدمين</CardTitle>
            <CardDescription>جميع المستخدمين المسجلين في النظام</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>المكتب</TableHead>
                  <TableHead>الدور</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{getTenantName(user.tenantId)}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          roleColors[user.role] || roleColors.employee
                        }
                      >
                        {roleLabels[user.role] || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          user.isActive
                            ? "bg-green-500/10 text-green-700 dark:text-green-400"
                            : "bg-red-500/10 text-red-700 dark:text-red-400"
                        }
                      >
                        {user.isActive ? "نشط" : "غير نشط"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {user.isActive === false ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRestore(user._id)}
                            title="استعادة المستخدم"
                          >
                            <RotateCcw className="h-4 w-4 text-green-600" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(user);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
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
      </div>

      <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={selectedUser as any}
        onSave={handleSave}
        tenantId={selectedUser?.tenantId?._id?.toString() || selectedUser?.tenantId || ''}
        branches={branches}
        tenants={tenants}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="تعطيل المستخدم"
        description="هل أنت متأكد من تعطيل هذا المستخدم؟"
      />
    </>
  );
}

