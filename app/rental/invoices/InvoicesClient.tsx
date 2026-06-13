"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Plus, Search, Download, Printer, Eye, RotateCcw, Trash2, Send, CheckCircle, FileCheck } from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { InvoiceDialog } from "@/components/invoices/InvoiceDialog";
import { DeleteDialog } from "@/components/shared/DeleteDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  createInvoice,
  updateInvoice,
  deleteInvoice,
  restoreInvoice,
  issueInvoice,
  markInvoicePaid,
} from "@/actions/invoice-actions";

interface Invoice {
  _id: string;
  invoiceNumber: string;
  bookingId?: any;
  customerId: any;
  issueDate: Date | string;
  dueDate: Date | string;
  subtotal: number;
  tax?: number;
  total: number;
  status: string;
  notes?: string;
}

interface InvoicesClientProps {
  invoices: Invoice[];
}

const statusColors: Record<string, string> = {
  draft: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  issued: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  paid: "bg-green-500/10 text-green-700 dark:text-green-400",
  overdue: "bg-red-500/10 text-red-700 dark:text-red-400",
  cancelled: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const statusLabels: Record<string, string> = {
  draft: "مسودة",
  issued: "صادرة",
  paid: "مدفوعة",
  overdue: "متأخرة",
  cancelled: "ملغاة",
};

export function InvoicesClient({ invoices: initialInvoices }: InvoicesClientProps) {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'issue' | 'paid' | null;
    invoiceId: string | null;
    title: string;
    description: string;
    confirmText: string;
    confirmButtonClass: string;
  }>({
    type: null,
    invoiceId: null,
    title: '',
    description: '',
    confirmText: 'موافق',
    confirmButtonClass: 'bg-blue-600 text-white hover:bg-blue-700',
  });
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (invoiceData: any) => {
    setIsLoading(true);
    try {
      let result: any;
      if (selectedInvoice) {
        result = await updateInvoice(selectedInvoice._id, invoiceData);
        if (result.success && result.data) {
          // Update the invoice in state
          setInvoices((prev) =>
            prev.map((i) =>
              i._id === selectedInvoice._id
                ? JSON.parse(JSON.stringify(result.data))
                : i
            )
          );
        }
      } else {
        result = await createInvoice(invoiceData);
        if (result.success && result.data) {
          // Add new invoice to state
          setInvoices((prev) => [
            JSON.parse(JSON.stringify(result.data)),
            ...prev,
          ]);
        }
      }

      if (result.success) {
        toast.success(result.message);
        setDialogOpen(false);
        setSelectedInvoice(null);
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
    if (!selectedInvoice) return;

    try {
      const result = await deleteInvoice(selectedInvoice._id);
      if (result.success) {
        // Update invoice status in state
        setInvoices((prev) =>
          prev.map((i) =>
            i._id === selectedInvoice._id ? { ...i, status: "cancelled" } : i
          )
        );
        toast.success(result.message);
        setDeleteDialogOpen(false);
        setSelectedInvoice(null);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الحذف");
    }
  };

  const handleRestore = async (invoiceId: string) => {
    try {
      const result = await restoreInvoice(invoiceId);
      if (result.success && result.data) {
        // Update the invoice in state
        setInvoices((prev) =>
          prev.map((i) =>
            i._id === invoiceId
              ? JSON.parse(JSON.stringify(result.data))
              : i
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

  const handleIssueInvoice = async (invoiceId: string) => {
    try {
      const result: any = await issueInvoice(invoiceId);
      if (result.success && result.data) {
        // Update the invoice in state
        setInvoices((prev) =>
          prev.map((i) =>
            i._id === invoiceId
              ? JSON.parse(JSON.stringify(result.data))
              : i
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إصدار الفاتورة");
    }
  };

  const handleMarkPaid = async (invoiceId: string) => {
    try {
      const result: any = await markInvoicePaid(invoiceId, "cash");
      if (result.success && result.data) {
        // Update the invoice in state
        setInvoices((prev) =>
          prev.map((i) =>
            i._id === invoiceId
              ? JSON.parse(JSON.stringify(result.data))
              : i
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء تحديث حالة الفاتورة");
    }
  };

  const openIssueConfirmation = (invoice: Invoice) => {
    setConfirmAction({
      type: 'issue',
      invoiceId: invoice._id,
      title: 'إصدار الفاتورة',
      description: `هل أنت متأكد من إصدار الفاتورة ${invoice.invoiceNumber}؟\n\nسيتم تغيير حالة الفاتورة من "مسودة" إلى "صادرة"، وسيكون بإمكانك إرسالها للعميل ${typeof invoice.customerId === 'object' ? invoice.customerId.name : 'العميل'}.`,
      confirmText: 'إصدار الفاتورة',
      confirmButtonClass: 'bg-blue-600 text-white hover:bg-blue-700',
    });
    setConfirmDialogOpen(true);
  };

  const openPaidConfirmation = (invoice: Invoice) => {
    setConfirmAction({
      type: 'paid',
      invoiceId: invoice._id,
      title: 'تحديد الفاتورة كمدفوعة',
      description: `هل أنت متأكد من تحديد الفاتورة ${invoice.invoiceNumber} كمدفوعة؟\n\nالمبلغ: ${invoice.total.toLocaleString()} ريال\nالعميل: ${typeof invoice.customerId === 'object' ? invoice.customerId.name : 'العميل'}\n\nبعد التأكيد، لن تتمكن من تعديل أو إلغاء هذه الفاتورة.`,
      confirmText: 'تأكيد الدفع',
      confirmButtonClass: 'bg-green-600 text-white hover:bg-green-700',
    });
    setConfirmDialogOpen(true);
  };

  const executeConfirmAction = async () => {
    if (!confirmAction.invoiceId) return;

    try {
      if (confirmAction.type === 'issue') {
        await handleIssueInvoice(confirmAction.invoiceId);
      } else if (confirmAction.type === 'paid') {
        await handleMarkPaid(confirmAction.invoiceId);
      }
      setConfirmDialogOpen(false);
      setConfirmAction({ 
        type: null, 
        invoiceId: null, 
        title: '', 
        description: '', 
        confirmText: 'موافق',
        confirmButtonClass: 'bg-blue-600 text-white hover:bg-blue-700',
      });
    } catch (error) {
      toast.error('حدث خطأ أثناء تنفيذ العملية');
    }
  };

  const filteredInvoices = invoices.filter(
    (invoice) =>
      invoice.invoiceNumber.includes(searchTerm) ||
      (typeof invoice.customerId === "object" &&
        invoice.customerId.name?.includes(searchTerm))
  );

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">إدارة الفواتير</h1>
            <p className="text-muted-foreground">
              إنشاء وإدارة فواتير الحجوزات
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => toast.info("جاري التصدير...")}
            >
              <Download className="ml-2 h-4 w-4" />
              تصدير
            </Button>
            <Button
              onClick={() => {
                setSelectedInvoice(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="ml-2 h-4 w-4" />
              فاتورة جديدة
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="بحث في الفواتير..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>رقم الفاتورة</TableHead>
                  <TableHead>العميل</TableHead>
                  <TableHead>تاريخ الإصدار</TableHead>
                  <TableHead>تاريخ الاستحقاق</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice._id}>
                    <TableCell className="font-mono">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      {typeof invoice.customerId === "object"
                        ? invoice.customerId.name
                        : "عميل"}
                    </TableCell>
                    <TableCell>
                      {new Date(invoice.issueDate).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell>
                      {new Date(invoice.dueDate).toLocaleDateString("en-US")}
                    </TableCell>
                    <TableCell className="font-bold">
                      {invoice.total.toLocaleString()} ريال
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          statusColors[invoice.status] || statusColors.draft
                        }
                      >
                        {statusLabels[invoice.status] || invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedInvoice(invoice);
                            setDialogOpen(true);
                          }}
                          title="عرض التفاصيل"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        
                        {/* Issue invoice button - only for draft status */}
                        {invoice.status === "draft" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openIssueConfirmation(invoice)}
                            title="إصدار الفاتورة"
                          >
                            <FileCheck className="h-4 w-4 text-blue-600" />
                          </Button>
                        )}

                        {/* Mark as paid button - for sent/overdue status */}
                        {(invoice.status === "sent" || invoice.status === "overdue") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openPaidConfirmation(invoice)}
                            title="تحديد كمدفوعة"
                          >
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </Button>
                        )}

                        {/* Restore or delete button */}
                        {invoice.status === "cancelled" ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRestore(invoice._id)}
                            title="استعادة الفاتورة"
                          >
                            <RotateCcw className="h-4 w-4 text-orange-600" />
                          </Button>
                        ) : invoice.status !== "paid" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedInvoice(invoice);
                              setDeleteDialogOpen(true);
                            }}
                            title="إلغاء الفاتورة"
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

      <InvoiceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        invoice={selectedInvoice as any}
        onSave={handleSave}
        isLoading={isLoading}
      />

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="حذف الفاتورة"
        description="هل أنت متأكد من حذف هذه الفاتورة؟"
      />

      {/* Confirmation Dialog for Status Changes */}
      <ConfirmDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        onConfirm={executeConfirmAction}
        title={confirmAction.title}
        description={confirmAction.description}
        confirmText={confirmAction.confirmText}
        confirmButtonClass={confirmAction.confirmButtonClass}
      />
    </>
  );
}

