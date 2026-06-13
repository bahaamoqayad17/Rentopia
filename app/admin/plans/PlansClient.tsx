"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, Plus, Edit, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { PlanDialog } from "@/components/superadmin/PlanDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { createPlan, updatePlan } from "@/actions/subscription-actions";

interface Plan {
  _id: string;
  name: string;
  description?: string;
  price: number;
  billingCycle: string;
  maxVehicles: number;
  maxUsers: number;
  features: string[];
  isActive: boolean;
}

interface PlansClientProps {
  plans: Plan[];
}

export function PlansClient({ plans: initialPlans }: PlansClientProps) {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (planData: any) => {
    setIsLoading(true);
    try {
      let result: { success: boolean; message: string; data?: any } = {
        success: false,
        message: "",
      };
      if (selectedPlan) {
        result = await updatePlan(selectedPlan._id, planData);
        if (result.success && result.data) {
          // Update the plan in state
          const updatedPlan = JSON.parse(JSON.stringify(result.data));
          setPlans((prev) =>
            prev.map((p) => (p._id === selectedPlan._id ? updatedPlan : p))
          );
        }
      } else {
        result = await createPlan(planData);
        if (result.success && result.data) {
          // Add new plan to state
          const newPlan = JSON.parse(JSON.stringify(result.data));
          setPlans((prev) => [newPlan, ...prev]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedPlan(null);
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

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة الخطط</h1>
            <p className="text-muted-foreground">إدارة خطط الاشتراك والأسعار</p>
          </div>
          <Button
            onClick={() => {
              setSelectedPlan(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="ml-2 h-4 w-4" />
            إضافة خطة جديدة
          </Button>
        </div>

        {/* Plans Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan._id}
              className={
                plan.isActive ? "border-2 border-primary" : "opacity-75"
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {plan.isActive && <Badge className="bg-primary">نشط</Badge>}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <div className="text-3xl font-bold">
                    {plan.price.toLocaleString()} ريال
                  </div>
                  <div className="text-sm text-muted-foreground">
                    /{plan.billingCycle === "monthly" ? "شهر" : "سنة"}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>المستخدمين</span>
                    <span className="font-bold">
                      {plan.maxUsers === 0 ? "غير محدود" : plan.maxUsers}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>السيارات</span>
                    <span className="font-bold">
                      {plan.maxVehicles === 0 ? "غير محدود" : plan.maxVehicles}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t">
                  {plan.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-sm"
                    >
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setSelectedPlan(plan);
                      setDialogOpen(true);
                    }}
                  >
                    <Edit className="ml-2 h-4 w-4" />
                    تعديل
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <PlanDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        plan={selectedPlan as any}
        onSave={handleSave}
        isLoading={isLoading}
      />
    </>
  );
}
