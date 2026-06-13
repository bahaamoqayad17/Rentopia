"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Building2,
  MapPin,
  Phone,
  User,
  Pencil,
  Trash2,
  Car,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { BranchDialog } from "@/components/branches/BranchDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  createBranch,
  updateBranch,
  deleteBranch,
  restoreBranch,
} from "@/actions/branch-actions";

interface Branch {
  _id: string;
  name: string;
  address?: string;
  phone?: string;
  manager?: any;
  managerId?: any; // Keep for backward compatibility
  vehiclesCount?: number;
  isActive?: boolean;
}

interface BranchesClientProps {
  branches: Branch[];
  users?: Array<{ _id: string; name: string; email?: string }>;
}

export function BranchesClient({
  branches: initialBranches,
  users = [],
}: BranchesClientProps) {
  const [branches, setBranches] = useState<Branch[]>(initialBranches);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (branchData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any };
      if (selectedBranch) {
        result = await updateBranch(selectedBranch._id, branchData);
        if (result.success && result.data) {
          // Update the branch in state
          const updatedBranch = JSON.parse(JSON.stringify(result.data));
          setBranches((prev) =>
            prev.map((b) => (b._id === selectedBranch._id ? updatedBranch : b))
          );
        }
      } else {
        result = await createBranch(branchData);
        if (result.success && result.data) {
          // Add new branch to state
          const newBranch = JSON.parse(JSON.stringify(result.data));
          setBranches((prev) => [newBranch, ...prev]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedBranch(null);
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
    if (!selectedBranch) return;

    try {
      const result = await deleteBranch(selectedBranch._id);
      if (result.success) {
        // Update branch status in state
        setBranches((prev) =>
          prev.map((b) =>
            b._id === selectedBranch._id ? { ...b, isActive: false } : b
          )
        );
        toast.success(result.message);
        setDeleteDialogOpen(false);
        setSelectedBranch(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (branchId: string) => {
    try {
      const result = await restoreBranch(branchId);
      if (result.success && result.data) {
        // Update the branch in state
        setBranches((prev) =>
          prev.map((b) =>
            b._id === branchId ? JSON.parse(JSON.stringify(result.data)) : b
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

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة الفروع</h1>
            <p className="text-muted-foreground">إدارة فروع مكتب التأجير</p>
          </div>
          <Button
            onClick={() => {
              setSelectedBranch(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة فرع جديد
          </Button>
        </div>

        {branches.length === 0 ? (
          <Card className="border-destructive/50 border-2 bg-destructive/5">
            <CardContent className="flex flex-col items-center justify-center py-16 px-6">
              <div className="rounded-full bg-destructive/10 p-4 mb-6">
                <AlertTriangle className="h-12 w-12 text-destructive" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-center text-destructive">
                لا توجد فروع مسجلة
              </h3>
              <p className="text-destructive/80 text-center max-w-md mb-6 leading-relaxed">
                يجب عليك إضافة فرع واحد على الأقل لتتمكن من الوصول إلى لوحة
                التحكم واستخدام باقي ميزات النظام. الفروع ضرورية لإدارة المركبات
                والحجوزات بشكل منظم.
              </p>
              <Button
                onClick={() => {
                  setSelectedBranch(null);
                  setDialogOpen(true);
                }}
                size="lg"
                variant="destructive"
                className="gap-2"
              >
                <Plus className="h-5 w-5" />
                إضافة أول فرع
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <Card key={branch._id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      {branch.name}
                      {branch.isActive === false && (
                        <Badge variant="secondary" className="text-xs">
                          غير نشط
                        </Badge>
                      )}
                    </CardTitle>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedBranch(branch);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {branch.isActive === false ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRestore(branch._id)}
                          title="استعادة الفرع"
                        >
                          <RotateCcw className="h-4 w-4 text-green-600" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedBranch(branch);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {branch.address && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{branch.address}</span>
                    </div>
                  )}
                  {branch.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{branch.phone}</span>
                    </div>
                  )}
                  {(branch.manager || branch.managerId) && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>
                        {(() => {
                          const manager = branch.manager || branch.managerId;
                          if (!manager) return "مدير";
                          if (typeof manager === "object" && manager !== null) {
                            return manager.name || manager.email || "مدير";
                          }
                          return "مدير";
                        })()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Car className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {branch.vehiclesCount || 0} سيارة
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <BranchDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        branch={selectedBranch as any}
        onSave={handleSave}
        users={users}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="حذف الفرع"
        description="هل أنت متأكد من حذف هذا الفرع؟"
      />
    </>
  );
}
