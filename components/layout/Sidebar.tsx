"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Car,
  Calendar,
  Users,
  Wrench,
  DollarSign,
  FileText,
  ShoppingCart,
  Settings,
  LayoutDashboard,
  Building2,
  Shield,
  UserCog,
  Lock,
  Bell,
  CreditCard,
  ChevronDown,
  ChevronLeft,
  TrendingUp,
  Database,
  BarChart3,
  AlertTriangle,
  Receipt,
  ClipboardList,
  FileSearch,
  LineChart,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

interface MenuItem {
  icon: any;
  label: string;
  path?: string;
  roles?: string[];
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  // Super Admin Section
  {
    icon: LayoutDashboard,
    label: "لوحة التحكم",
    path: "/admin",
    roles: ["admin"],
  },
  {
    icon: Shield,
    label: "إدارة النظام",
    roles: ["admin"],
    children: [
      { icon: Building2, label: "المكاتب", path: "/admin/tenants" },
      {
        icon: TrendingUp,
        label: "الاشتراكات",
        path: "/admin/subscriptions",
      },
      { icon: CreditCard, label: "خطط الاشتراك", path: "/admin/plans" },
      { icon: Database, label: "النظام", path: "/admin/system" },
      { icon: BarChart3, label: "التحليلات", path: "/admin/analytics" },
      {
        icon: ShoppingCart,
        label: "السوق المشترك",
        path: "/admin/marketplace",
      },
    ],
  },
  {
    icon: Settings,
    label: "الإعدادات",
    roles: ["admin"],
    children: [
      { icon: Lock, label: "الأمان والحماية", path: "/admin/security" },
      { icon: Bell, label: "الإشعارات", path: "/admin/notifications" },
      { icon: UserCog, label: "المستخدمين", path: "/admin/users" },
      { icon: CreditCard, label: "الفوترة", path: "/admin/billing" },
    ],
  },

  {
    icon: DollarSign,
    label: "الإيرادات والمصروفات",
    path: "/admin/finance",
    roles: ["admin"],
  },

  // Office Pages
  {
    icon: LayoutDashboard,
    label: "لوحة التحكم",
    path: "/rental",
    roles: ["rental"],
  },
  {
    icon: Car,
    label: "إدارة الأسطول",
    path: "/rental/fleet",
    roles: ["rental"],
  },
  {
    icon: Calendar,
    label: "الحجوزات",
    path: "/rental/bookings",
    roles: ["rental"],
  },
  {
    icon: Users,
    label: "العملاء",
    path: "/rental/customers",
    roles: ["rental"],
  },
  {
    icon: UserCog,
    label: "الموظفين",
    path: "/rental/employees",
    roles: ["rental"],
  },
  {
    icon: Wrench,
    label: "الصيانة",
    path: "/rental/maintenance",
    roles: ["rental"],
  },
  {
    icon: DollarSign,
    label: "المالية",
    roles: ["rental"],
    children: [
      {
        icon: DollarSign,
        label: "الإيرادات والمصروفات",
        path: "/rental/finance",
      },
      { icon: Receipt, label: "الفواتير", path: "/rental/invoices" },
      {
        icon: ClipboardList,
        label: "كشوف الموردين",
        path: "/rental/supplier-accounts",
      },
    ],
  },
  {
    icon: AlertTriangle,
    label: "المخالفات والحوادث",
    path: "/rental/violations",
    roles: ["rental"],
  },
  {
    icon: LineChart,
    label: "تحليل أداء السيارات",
    path: "/rental/vehicle-analytics",
    roles: ["rental"],
  },
  {
    icon: FileText,
    label: "التقارير",
    path: "/rental/reports",
    roles: ["rental"],
  },
  {
    icon: ShoppingCart,
    label: "السوق المشترك",
    path: "/rental/marketplace",
    roles: ["rental"],
  },
  {
    icon: Building2,
    label: "الفروع",
    path: "/rental/branches",
    roles: ["rental"],
  },
  // {
  //   icon: UserCog,
  //   label: "المستخدمين",
  //   path: "/rental/users",
  //   roles: ["rental"],
  // },
  {
    icon: Bell,
    label: "الإشعارات",
    path: "/rental/notifications",
    roles: ["rental"],
  },
  {
    icon: FileSearch,
    label: "سجلات التدقيق",
    path: "/rental/audit-logs",
    roles: ["rental"],
  },
  {
    icon: Settings,
    label: "الإعدادات",
    path: "/rental/settings",
    roles: ["rental"],
  },
];

const MenuItem = ({ item, level = 0 }: { item: MenuItem; level?: number }) => {
  const pathname = usePathname();

  const hasChildren = item.children && item.children.length > 0;
  const isActive = item.path ? pathname === item.path : false;

  // Check if any child is active
  const hasActiveChild =
    hasChildren && item.children?.some((child) => child.path === pathname);

  const [isOpen, setIsOpen] = useState(hasActiveChild || false);

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex items-center justify-between w-full gap-3 px-4 py-3 rounded-lg transition-colors",
            "text-sidebar-foreground hover:bg-sidebar-accent/50"
          )}
        >
          <div className="flex items-center gap-3">
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </div>
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
        {isOpen && (
          <div className="mr-4 mt-1 space-y-1">
            {item.children?.map((child, idx) => (
              <MenuItem key={idx} item={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.path || "#"}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
        level > 0 && "mr-4",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50"
      )}
    >
      <item.icon className="h-5 w-5" />
      <span>{item.label}</span>
    </Link>
  );
};

export const Sidebar = () => {
  const pathname = usePathname();
  const role = pathname.startsWith("/admin") ? "admin" : "rental";
  const user = {
    name: "Bahaa",
    role,
  };

  const filteredMenuItems = menuItems.filter((item) => {
    if (!item.roles) return true;
    return user?.role && item.roles.includes(user.role);
  });

  return (
    <aside className="w-64 bg-sidebar border-l border-sidebar-border h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="bg-sidebar-primary p-2 rounded-lg">
            <Car className="h-6 w-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-sidebar-foreground">
              رنتوبيا
            </h2>
            <p className="text-xs text-sidebar-foreground/70">نظام الإدارة</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {filteredMenuItems.map((item, idx) => (
          <MenuItem key={idx} item={item} />
        ))}
      </nav>
    </aside>
  );
};
