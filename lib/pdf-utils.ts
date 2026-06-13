"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import arabicReshaper from "arabic-reshaper";
import bidi from "bidi-js";

interface ViolationData {
  _id: string;
  vehicleId: any;
  customerId: any;
  violationNumber?: string;
  date: Date | string;
}

interface ExportOptions {
  violations: ViolationData[];
  getCustomerName: (customer: any) => string;
  getCustomerLicenseNumber: (customer: any) => string;
  getVehicleType: (vehicle: any) => string;
  getVehiclePlateNumber: (vehicle: any) => string;
  getVehicleColor: (vehicle: any) => string;
  tenantName?: string; // Company/Office name for formal letter
  tenantPhone?: string; // Mobile/Phone number
  tenantCommercialNumber?: string; // Commercial registration number
}

// Cache for loaded font
let arabicFontLoaded = false;

/**
 * Load Arabic font into jsPDF document from public folder
 */
async function loadArabicFont(doc: jsPDF): Promise<boolean> {
  if (arabicFontLoaded) {
    return true;
  }

  try {
    // Try to load Arabic font from public folder
    // You need to add an Arabic font file (TTF) to public/fonts/
    // Recommended: Download Amiri-Regular.ttf or NotoSansArabic-Regular.ttf
    const response = await fetch("/fonts/Amiri-Regular.ttf").catch(() => null);

    if (response && response.ok) {
      const fontArrayBuffer = await response.arrayBuffer();
      const bytes = new Uint8Array(fontArrayBuffer);

      // Convert ArrayBuffer to base64 efficiently
      let binary = "";
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const fontBase64 = btoa(binary);

      // Add font to jsPDF Virtual File System
      doc.addFileToVFS("Amiri-Regular.ttf", fontBase64);
      doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
      doc.addFont("Amiri-Regular.ttf", "Amiri", "bold");

      arabicFontLoaded = true;
      return true;
    }

    // If font file not found, return false
    console.warn("Arabic font file not found at /fonts/Amiri-Regular.ttf");
    return false;
  } catch (error) {
    console.error("Error loading Arabic font:", error);
    return false;
  }
}

/**
 * Process Arabic text for proper display in PDF
 */
function processArabicText(text: string): string {
  if (!text || typeof text !== "string") return text || "";

  try {
    // Check if text contains Arabic characters
    const arabicRegex = /[\u0600-\u06FF]/;
    if (!arabicRegex.test(text)) {
      return text; // Return as-is if no Arabic characters
    }

    // Reshape Arabic text
    const reshaped = arabicReshaper.reshape(text);
    // Apply bidirectional algorithm for RTL
    const bidiText = bidi(reshaped);

    return bidiText;
  } catch (error) {
    console.error("Error processing Arabic text:", error);
    return text; // Return original text if processing fails
  }
}

/**
 * Set font for text - use Arabic font if text contains Arabic
 */
function setFontForText(
  doc: jsPDF,
  text: string,
  style: string = "normal"
): void {
  const arabicRegex = /[\u0600-\u06FF]/;
  if (arabicRegex.test(text) && arabicFontLoaded) {
    // Use Arabic font if available
    try {
      doc.setFont("Amiri", style);
      return;
    } catch (e) {
      // Font not available, continue with default
    }
  }
  // Use default font for non-Arabic or if Arabic font not available
  doc.setFont("helvetica", style);
}

/**
 * Export violations to PDF in formal letter format
 */
export async function exportViolationsToPDF(options: ExportOptions) {
  const {
    violations,
    getCustomerName,
    getCustomerLicenseNumber,
    getVehicleType,
    getVehiclePlateNumber,
    getVehicleColor,
    tenantName = "مكتب التأجير",
    tenantPhone,
    tenantCommercialNumber,
  } = options;

  // Create new PDF document
  const doc = new jsPDF({
    orientation: "portrait", // Portrait for formal letter format
    unit: "mm",
    format: "a4",
  });

  // Load Arabic font
  await loadArabicFont(doc);

  // Set default font
  doc.setFont("helvetica");

  let yPos = 20;

  // Date at top right
  doc.setFontSize(10);
  const currentDate = new Date();
  const formattedDate = `${currentDate.getFullYear()}/${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}/${String(currentDate.getDate()).padStart(2, "0")}`;
  const dateLabel = processArabicText("التاريخ:");
  setFontForText(doc, dateLabel);
  doc.text(dateLabel, 180, yPos, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(formattedDate, 195, yPos, { align: "right" });
  yPos += 7;

  // Recipient information
  const recipientTitle = processArabicText("الفاضل/ مدير عمليات المرور");
  setFontForText(doc, recipientTitle);
  doc.text(recipientTitle, 195, yPos, { align: "right" });
  yPos += 5;
  const recipientOrg = processArabicText("شرطة عمان السلطانية");
  setFontForText(doc, recipientOrg);
  doc.text(recipientOrg, 195, yPos, { align: "right" });
  yPos += 10;

  // Sender name (Company name) - centered
  doc.setFontSize(14);
  const senderName = processArabicText(tenantName);
  setFontForText(doc, senderName, "bold");
  doc.text(senderName, 105, yPos, { align: "center" });
  yPos += 6;

  // Tenant details (phone and commercial number) - centered below name
  if (tenantPhone || tenantCommercialNumber) {
    doc.setFontSize(9);
    const tenantDetails: string[] = [];
    if (tenantPhone) {
      tenantDetails.push(`الهاتف: ${tenantPhone}`);
    }
    if (tenantCommercialNumber) {
      tenantDetails.push(`السجل التجاري: ${tenantCommercialNumber}`);
    }
    if (tenantDetails.length > 0) {
      const detailsText = processArabicText(tenantDetails.join(" - "));
      setFontForText(doc, detailsText);
      doc.text(detailsText, 105, yPos, { align: "center" });
      yPos += 5;
    }
  }
  yPos += 2;

  // Formal greeting
  doc.setFontSize(11);
  const greeting = processArabicText("السلام عليكم و رحمة الله و بركاته.");
  setFontForText(doc, greeting);
  doc.text(greeting, 105, yPos, { align: "center" });
  yPos += 10;

  // Subject line
  doc.setFontSize(12);
  const subjectLabel = processArabicText("الموضوع : مخالفات مرورية");
  setFontForText(doc, subjectLabel, "bold");
  doc.text(subjectLabel, 105, yPos, { align: "center" });
  yPos += 10;

  // Body text
  doc.setFontSize(11);
  const bodyText = processArabicText(
    "نتقدم اليكم بطلب تحويل هذه المخالفة المرورية على هذا الاسم الموضح أدناه و في العقود المرفقة مع هذا الخطاب"
  );
  setFontForText(doc, bodyText);
  const splitBody = doc.splitTextToSize(bodyText, 170);
  doc.text(splitBody, 20, yPos);
  yPos += splitBody.length * 6 + 8;

  // Prepare table data
  const tableData = violations.map((violation, index) => {
    const violationDate = new Date(violation.date);
    const formattedDate = `${violationDate.getFullYear()}/${String(
      violationDate.getMonth() + 1
    ).padStart(2, "0")}/${String(violationDate.getDate()).padStart(2, "0")}`;

    return [
      String(index + 1), // Row number
      processArabicText(getCustomerName(violation.customerId) || "-"),
      processArabicText(getCustomerLicenseNumber(violation.customerId) || "-"),
      processArabicText(getVehicleType(violation.vehicleId) || "-"),
      processArabicText(getVehiclePlateNumber(violation.vehicleId) || "-"),
      processArabicText(getVehicleColor(violation.vehicleId) || "-"),
      violation.violationNumber || "-",
      formattedDate,
    ];
  });

  // Add table
  autoTable(doc, {
    head: [
      [
        processArabicText("م"),
        processArabicText("الاسم"),
        processArabicText("رقم رخصة القيادة"),
        processArabicText("نوع المركبة"),
        processArabicText("رقم اللوحة"),
        processArabicText("لون المركبة"),
        processArabicText("رقم المخالفة"),
        processArabicText("تاريخ المخالفة"),
      ],
    ],
    body: tableData,
    startY: yPos,
    styles: {
      font: arabicFontLoaded ? "Amiri" : "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: [0, 0, 0],
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      fontSize: 9,
      font: arabicFontLoaded ? "Amiri" : "helvetica",
      lineWidth: 0.5,
      lineColor: [0, 0, 0],
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    columnStyles: {
      0: { cellWidth: 10 }, // م (row number)
      1: { cellWidth: 30 }, // الاسم
      2: { cellWidth: 25 }, // رقم رخصة القيادة
      3: { cellWidth: 25 }, // نوع المركبة
      4: { cellWidth: 25 }, // رقم اللوحة
      5: { cellWidth: 20 }, // لون المركبة
      6: { cellWidth: 25 }, // رقم المخالفة
      7: { cellWidth: 25 }, // تاريخ المخالفة
    },
    margin: { top: yPos, left: 20, right: 20 },
    tableWidth: "wrap",
    theme: "plain",
  });

  // Add disclaimer and closing
  const finalY = (doc as any).lastAutoTable.finalY || yPos;
  yPos = finalY + 10;

  doc.setFontSize(11);
  const disclaimer = processArabicText(
    "ونتحمل المسؤولية في حال عدم صحة البيانات"
  );
  setFontForText(doc, disclaimer);
  doc.text(disclaimer, 20, yPos);
  yPos += 8;

  const thanks = processArabicText("شاكرين على حسن تعاونكم الدائم");
  setFontForText(doc, thanks);
  doc.text(thanks, 20, yPos);
  yPos += 8;

  const closing = processArabicText("وتفضلوا بقبول فائق الاحترام والتقدير");
  setFontForText(doc, closing);
  doc.text(closing, 20, yPos);
  yPos += 15;

  // Footer with company name and details
  doc.setFontSize(9);
  const footerName = processArabicText(tenantName);
  setFontForText(doc, footerName);
  doc.text(footerName, 20, 280, { align: "left" });

  // Add phone and commercial number in footer if available
  if (tenantPhone || tenantCommercialNumber) {
    const footerDetails: string[] = [];
    if (tenantPhone) {
      footerDetails.push(`الهاتف: ${tenantPhone}`);
    }
    if (tenantCommercialNumber) {
      footerDetails.push(`السجل التجاري: ${tenantCommercialNumber}`);
    }
    if (footerDetails.length > 0) {
      const footerDetailsText = processArabicText(footerDetails.join(" - "));
      setFontForText(doc, footerDetailsText);
      doc.text(footerDetailsText, 20, 285, { align: "left" });
    }
  }

  // Save the PDF
  const fileName = `violations-report-${
    new Date().toISOString().split("T")[0]
  }.pdf`;
  doc.save(fileName);
}

/**
 * Export single violation to PDF in formal letter format
 */
export async function exportSingleViolationToPDF(
  options: ExportOptions & { violation: ViolationData }
) {
  const {
    violation,
    getCustomerName,
    getCustomerLicenseNumber,
    getVehicleType,
    getVehiclePlateNumber,
    getVehicleColor,
    tenantName = "مكتب التأجير",
    tenantPhone,
    tenantCommercialNumber,
  } = options;

  // Create new PDF document
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Load Arabic font
  await loadArabicFont(doc);

  // Set default font
  doc.setFont("helvetica");

  let yPos = 20;

  // Date at top right
  doc.setFontSize(10);
  const currentDate = new Date();
  const formattedDate = `${currentDate.getFullYear()}/${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}/${String(currentDate.getDate()).padStart(2, "0")}`;
  const dateLabel = processArabicText("التاريخ:");
  setFontForText(doc, dateLabel);
  doc.text(dateLabel, 180, yPos, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(formattedDate, 195, yPos, { align: "right" });
  yPos += 7;

  // Recipient information
  const recipientTitle = processArabicText("الفاضل/ مدير عمليات المرور");
  setFontForText(doc, recipientTitle);
  doc.text(recipientTitle, 195, yPos, { align: "right" });
  yPos += 5;
  const recipientOrg = processArabicText("شرطة عمان السلطانية");
  setFontForText(doc, recipientOrg);
  doc.text(recipientOrg, 195, yPos, { align: "right" });
  yPos += 10;

  // Sender name (Company name) - centered
  doc.setFontSize(14);
  const senderName = processArabicText(tenantName);
  setFontForText(doc, senderName, "bold");
  doc.text(senderName, 105, yPos, { align: "center" });
  yPos += 6;

  // Tenant details (phone and commercial number) - centered below name
  if (tenantPhone || tenantCommercialNumber) {
    doc.setFontSize(9);
    const tenantDetails: string[] = [];
    if (tenantPhone) {
      tenantDetails.push(`الهاتف: ${tenantPhone}`);
    }
    if (tenantCommercialNumber) {
      tenantDetails.push(`السجل التجاري: ${tenantCommercialNumber}`);
    }
    if (tenantDetails.length > 0) {
      const detailsText = processArabicText(tenantDetails.join(" - "));
      setFontForText(doc, detailsText);
      doc.text(detailsText, 105, yPos, { align: "center" });
      yPos += 5;
    }
  }
  yPos += 2;

  // Formal greeting
  doc.setFontSize(11);
  const greeting = processArabicText("السلام عليكم و رحمة الله و بركاته.");
  setFontForText(doc, greeting);
  doc.text(greeting, 105, yPos, { align: "center" });
  yPos += 10;

  // Subject line
  doc.setFontSize(12);
  const subjectLabel = processArabicText("الموضوع : مخالفة مرورية");
  setFontForText(doc, subjectLabel, "bold");
  doc.text(subjectLabel, 105, yPos, { align: "center" });
  yPos += 10;

  // Body text
  doc.setFontSize(11);
  const bodyText = processArabicText(
    "نتقدم اليكم بطلب تحويل هذه المخالفة المرورية على هذا الاسم الموضح أدناه و في العقود المرفقة مع هذا الخطاب"
  );
  setFontForText(doc, bodyText);
  const splitBody = doc.splitTextToSize(bodyText, 170);
  doc.text(splitBody, 20, yPos);
  yPos += splitBody.length * 6 + 8;

  // Format violation date
  const violationDate = new Date(violation.date);
  const formattedViolationDate = `${violationDate.getFullYear()}/${String(
    violationDate.getMonth() + 1
  ).padStart(2, "0")}/${String(violationDate.getDate()).padStart(2, "0")}`;

  // Add table with violation details
  autoTable(doc, {
    head: [
      [
        processArabicText("م"),
        processArabicText("الاسم"),
        processArabicText("رقم رخصة القيادة"),
        processArabicText("نوع المركبة"),
        processArabicText("رقم اللوحة"),
        processArabicText("لون المركبة"),
        processArabicText("رقم المخالفة"),
        processArabicText("تاريخ المخالفة"),
      ],
    ],
    body: [
      [
        "1",
        processArabicText(getCustomerName(violation.customerId) || "-"),
        processArabicText(
          getCustomerLicenseNumber(violation.customerId) || "-"
        ),
        processArabicText(getVehicleType(violation.vehicleId) || "-"),
        processArabicText(getVehiclePlateNumber(violation.vehicleId) || "-"),
        processArabicText(getVehicleColor(violation.vehicleId) || "-"),
        violation.violationNumber || "-",
        formattedViolationDate,
      ],
    ],
    startY: yPos,
    styles: {
      font: arabicFontLoaded ? "Amiri" : "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: [0, 0, 0],
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      fontSize: 9,
      font: arabicFontLoaded ? "Amiri" : "helvetica",
      lineWidth: 0.5,
      lineColor: [0, 0, 0],
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    columnStyles: {
      0: { cellWidth: 10 }, // م (row number)
      1: { cellWidth: 30 }, // الاسم
      2: { cellWidth: 25 }, // رقم رخصة القيادة
      3: { cellWidth: 25 }, // نوع المركبة
      4: { cellWidth: 25 }, // رقم اللوحة
      5: { cellWidth: 20 }, // لون المركبة
      6: { cellWidth: 25 }, // رقم المخالفة
      7: { cellWidth: 25 }, // تاريخ المخالفة
    },
    margin: { top: yPos, left: 20, right: 20 },
    tableWidth: "wrap",
    theme: "plain",
  });

  // Add disclaimer and closing
  const finalY = (doc as any).lastAutoTable.finalY || yPos;
  yPos = finalY + 10;

  doc.setFontSize(11);
  const disclaimer = processArabicText(
    "ونتحمل المسؤولية في حال عدم صحة البيانات"
  );
  setFontForText(doc, disclaimer);
  doc.text(disclaimer, 20, yPos);
  yPos += 8;

  const thanks = processArabicText("شاكرين على حسن تعاونكم الدائم");
  setFontForText(doc, thanks);
  doc.text(thanks, 20, yPos);
  yPos += 8;

  const closing = processArabicText("وتفضلوا بقبول فائق الاحترام والتقدير");
  setFontForText(doc, closing);
  doc.text(closing, 20, yPos);
  yPos += 15;

  // Footer with company name and details
  doc.setFontSize(9);
  const footerName = processArabicText(tenantName);
  setFontForText(doc, footerName);
  doc.text(footerName, 20, 280, { align: "left" });

  // Add phone and commercial number in footer if available
  if (tenantPhone || tenantCommercialNumber) {
    const footerDetails: string[] = [];
    if (tenantPhone) {
      footerDetails.push(`الهاتف: ${tenantPhone}`);
    }
    if (tenantCommercialNumber) {
      footerDetails.push(`السجل التجاري: ${tenantCommercialNumber}`);
    }
    if (footerDetails.length > 0) {
      const footerDetailsText = processArabicText(footerDetails.join(" - "));
      setFontForText(doc, footerDetailsText);
      doc.text(footerDetailsText, 20, 285, { align: "left" });
    }
  }

  // Save the PDF
  const fileName = `violation-${violation.violationNumber || violation._id}-${
    new Date().toISOString().split("T")[0]
  }.pdf`;
  doc.save(fileName);
}

interface BookingData {
  _id: string;
  bookingNumber: string;
  vehicleId: any;
  customerId: any;
  startDate: Date | string;
  endDate: Date | string;
  totalAmount: number;
  deposit?: number;
  status: string;
  startMileage?: number;
  endMileage?: number;
  startFuel?: number;
  endFuel?: number;
  checkoutNotes?: string;
  checkinNotes?: string;
  checkoutDate?: Date | string;
  checkinDate?: Date | string;
}

interface BookingExportOptions {
  booking: BookingData;
  getCustomerName: (customer: any) => string;
  getCustomerPhone: (customer: any) => string;
  getCustomerLicenseNumber?: (customer: any) => string;
  getCustomerIdNumber?: (customer: any) => string;
  getCustomerAddress?: (customer: any) => string;
  getVehicleName: (vehicle: any) => string;
  getVehiclePlateNumber: (vehicle: any) => string;
  getVehicleModel?: (vehicle: any) => string;
  getVehicleColor?: (vehicle: any) => string;
  getVehicleCategory?: (vehicle: any) => string;
  tenantName?: string; // Company/Office name
  tenantPhone?: string; // Mobile/Phone number
  tenantAddress?: string; // Office address
  tenantCommercialNumber?: string; // Commercial registration number
}

const statusLabels: Record<string, string> = {
  pending: "معلق",
  active: "نشط",
  completed: "مكتمل",
  cancelled: "ملغي",
};

/**
 * Export single booking to PDF in formal contract format
 * Based on car_rental_contract.md template with RTL support
 * Designed to match the exact layout and structure of the template
 */
export async function exportBookingToPDF(options: BookingExportOptions) {
  try {
    const {
      booking,
      getCustomerName,
      getCustomerPhone,
      getCustomerLicenseNumber,
      getCustomerIdNumber,
      getCustomerAddress,
      getVehicleName,
      getVehiclePlateNumber,
      getVehicleModel,
      getVehicleColor,
      getVehicleCategory,
      tenantName = "مكتب التأجير",
      tenantPhone,
      tenantAddress,
      tenantCommercialNumber,
    } = options;

    // Validate required fields
    if (!booking) {
      throw new Error("بيانات الحجز غير متوفرة");
    }

    if (!booking.bookingNumber) {
      throw new Error("رقم الحجز غير متوفر");
    }

    // Create new PDF document
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Load Arabic font
    await loadArabicFont(doc);

    // Set default font
    doc.setFont("helvetica");

    // Helper function to check if we need a new page
    const checkPageBreak = (requiredSpace: number): void => {
      if (yPos + requiredSpace > 270) {
        doc.addPage();
        yPos = 20;
      }
    };

    // Helper function to add horizontal rule (visual separator)
    const addHorizontalRule = (): void => {
      yPos += 3;
      doc.setDrawColor(200, 200, 200);
      doc.line(20, yPos, 190, yPos);
      yPos += 5;
    };

    let yPos = 20;
    const pageWidth = 210;
    const marginRight = 20;
    const marginLeft = 20;
    const contentWidth = pageWidth - marginLeft - marginRight;
    const rightEdge = pageWidth - marginRight;

    // ===== PAGE 1: HEADER AND PARTIES =====

    // Header: Greeting (centered)
    doc.setFontSize(14);
    const greeting = processArabicText("السلام عليكم ورحمة الله وبركاته");
    setFontForText(doc, greeting, "bold");
    doc.text(greeting, pageWidth / 2, yPos, { align: "center" });
    yPos += 10;

    // Title: Contract Title (centered, larger)
    doc.setFontSize(18);
    const contractTitle = processArabicText("عــقــد إيــجــار ســيــارة");
    setFontForText(doc, contractTitle, "bold");
    doc.text(contractTitle, pageWidth / 2, yPos, { align: "center" });
    yPos += 10;

    // Contract Date Introduction
    doc.setFontSize(11);
    const contractDateIntro = processArabicText(
      "الحمد لله وحده، والصلاة والسلام على من لا نبي بعده."
    );
    setFontForText(doc, contractDateIntro);
    const splitIntro = doc.splitTextToSize(contractDateIntro, contentWidth);
    doc.text(splitIntro, rightEdge, yPos, { align: "right" });
    yPos += splitIntro.length * 5 + 4;

    const currentDate = new Date();
    const formattedDate = `${currentDate.getFullYear()}/${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}/${String(currentDate.getDate()).padStart(2, "0")}`;
    // Process the full date text including the date numbers
    const dateText = processArabicText(
      `تم بتاريخ ${formattedDate} إبرام هذا العقد بين كل من:`
    );
    setFontForText(doc, dateText);
    doc.text(dateText, rightEdge, yPos, { align: "right" });
    yPos += 10;

    // Horizontal rule separator
    addHorizontalRule();

    // ===== FIRST PARTY: Rental Office =====
    doc.setFontSize(13);
    const firstPartyTitle = processArabicText(
      "أولًا: الطرف الأول (مكتب التأجير)"
    );
    setFontForText(doc, firstPartyTitle, "bold");
    doc.text(firstPartyTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    doc.setFontSize(11);
    const officeNameLabel = processArabicText("اسم المكتب:");
    const officeNameValue = tenantName
      ? processArabicText(tenantName)
      : processArabicText("مكتب التأجير");
    setFontForText(doc, officeNameLabel, "bold");
    setFontForText(doc, officeNameValue, "bold");
    doc.text(officeNameLabel, rightEdge, yPos, { align: "right" });
    doc.text(
      officeNameValue,
      rightEdge - doc.getTextWidth(officeNameLabel) - 5,
      yPos,
      { align: "right" }
    );
    yPos += 7;

    if (tenantAddress) {
      const officeAddressLabel = processArabicText("العنوان:");
      const officeAddressValue = processArabicText(tenantAddress);
      setFontForText(doc, officeAddressLabel, "bold");
      setFontForText(doc, officeAddressValue, "bold");
      doc.text(officeAddressLabel, rightEdge, yPos, { align: "right" });
      doc.text(
        officeAddressValue,
        rightEdge - doc.getTextWidth(officeAddressLabel) - 5,
        yPos,
        { align: "right" }
      );
      yPos += 7;
    }

    if (tenantPhone) {
      const officePhoneLabel = processArabicText("رقم الجوال:");
      const officePhoneValue = processArabicText(tenantPhone);
      setFontForText(doc, officePhoneLabel, "bold");
      setFontForText(doc, officePhoneValue, "bold");
      doc.text(officePhoneLabel, rightEdge, yPos, { align: "right" });
      doc.text(
        officePhoneValue,
        rightEdge - doc.getTextWidth(officePhoneLabel) - 5,
        yPos,
        { align: "right" }
      );
      yPos += 7;
    }

    yPos += 5;
    addHorizontalRule();

    // ===== SECOND PARTY: Customer =====
    doc.setFontSize(13);
    const secondPartyTitle = processArabicText(
      "ثانيًا: الطرف الثاني (المستأجر)"
    );
    setFontForText(doc, secondPartyTitle, "bold");
    doc.text(secondPartyTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    doc.setFontSize(11);
    const customerNameLabelText = "الاسم الكامل:";
    const customerNameLabel = processArabicText(customerNameLabelText);
    const customerNameRaw = getCustomerName(booking.customerId) || "-";
    const customerNameValue =
      customerNameRaw !== "-"
        ? processArabicText(customerNameRaw)
        : processArabicText("-");
    setFontForText(doc, customerNameLabel, "bold");
    doc.text(customerNameLabel, rightEdge, yPos, { align: "right" });
    setFontForText(doc, customerNameValue, "bold");
    doc.text(
      customerNameValue,
      rightEdge - doc.getTextWidth(customerNameLabel) - 5,
      yPos,
      { align: "right" }
    );
    yPos += 7;

    // Customer ID/Passport
    const customerId = getCustomerIdNumber
      ? getCustomerIdNumber(booking.customerId)
      : null;
    if (customerId && customerId !== "-") {
      const customerIdLabel = processArabicText("رقم الهوية / الجواز:");
      // ID numbers are usually numeric, but process if it contains Arabic
      const customerIdValue = processArabicText(String(customerId));
      setFontForText(doc, customerIdLabel, "bold");
      setFontForText(doc, customerIdValue, "bold");
      doc.text(customerIdLabel, rightEdge, yPos, { align: "right" });
      doc.text(
        customerIdValue,
        rightEdge - doc.getTextWidth(customerIdLabel) - 5,
        yPos,
        { align: "right" }
      );
      yPos += 7;
    }

    // Customer Address
    const customerAddress = getCustomerAddress
      ? getCustomerAddress(booking.customerId)
      : null;
    if (customerAddress && customerAddress !== "-") {
      const customerAddressLabel = processArabicText("العنوان:");
      const customerAddressValue = processArabicText(String(customerAddress));
      setFontForText(doc, customerAddressLabel, "bold");
      setFontForText(doc, customerAddressValue, "bold");
      doc.text(customerAddressLabel, rightEdge, yPos, { align: "right" });
      doc.text(
        customerAddressValue,
        rightEdge - doc.getTextWidth(customerAddressLabel) - 5,
        yPos,
        { align: "right" }
      );
      yPos += 7;
    }

    // Customer Phone
    const customerPhone = getCustomerPhone(booking.customerId);
    if (customerPhone && customerPhone !== "-") {
      const customerPhoneLabelText = "رقم الجوال:";
      const customerPhoneLabel = processArabicText(customerPhoneLabelText);
      // Phone numbers might contain Arabic digits or text, process it
      const customerPhoneValue = processArabicText(String(customerPhone));
      setFontForText(doc, customerPhoneLabel, "bold");
      doc.text(customerPhoneLabel, rightEdge, yPos, { align: "right" });
      setFontForText(doc, customerPhoneValue, "bold");
      doc.text(
        customerPhoneValue,
        rightEdge - doc.getTextWidth(customerPhoneLabel) - 5,
        yPos,
        { align: "right" }
      );
      yPos += 7;
    }

    yPos += 5;
    addHorizontalRule();

    // Check if we need a new page before vehicle details
    checkPageBreak(50);

    // ===== THIRD SECTION: Vehicle Details =====
    doc.setFontSize(13);
    const vehicleTitle = processArabicText("ثالثًا: تفاصيل السيارة المؤجرة");
    setFontForText(doc, vehicleTitle, "bold");
    doc.text(vehicleTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    // Prepare vehicle data
    // Get vehicle category with proper fallback
    let vehicleCategory = "-";
    if (getVehicleCategory) {
      const categoryValue = getVehicleCategory(booking.vehicleId);
      // Check if category exists and is not empty string or just "-"
      if (
        categoryValue &&
        categoryValue !== "-" &&
        typeof categoryValue === "string" &&
        categoryValue.trim() !== ""
      ) {
        vehicleCategory = categoryValue;
      } else {
        // Fallback to vehicle name if category is empty
        const vehicleName = getVehicleName(booking.vehicleId);
        if (
          vehicleName &&
          vehicleName !== "-" &&
          typeof vehicleName === "string" &&
          vehicleName.trim() !== ""
        ) {
          vehicleCategory = vehicleName;
        }
      }
    } else {
      // If getVehicleCategory is not provided, use vehicle name
      const vehicleName = getVehicleName(booking.vehicleId);
      if (
        vehicleName &&
        vehicleName !== "-" &&
        typeof vehicleName === "string" &&
        vehicleName.trim() !== ""
      ) {
        vehicleCategory = vehicleName;
      }
    }

    // Final safety check - ensure we never have an empty value
    if (!vehicleCategory || vehicleCategory.trim() === "") {
      vehicleCategory = "-";
    }

    const vehicleModel = getVehicleModel
      ? getVehicleModel(booking.vehicleId) || "-"
      : getVehicleName(booking.vehicleId) || "-";
    const vehiclePlate = getVehiclePlateNumber(booking.vehicleId) || "-";
    const fuelStatus =
      booking.startFuel !== undefined && booking.startFuel !== null
        ? `${Number(booking.startFuel)}%`
        : "-";
    const kmStart = booking.startMileage
      ? `${Number(booking.startMileage).toLocaleString()} كم`
      : "-";

    // Vehicle details table (without color field)
    const vehicleTableData: any[][] = [
      [processArabicText("نوع المركبة"), processArabicText(vehicleCategory)],
      [processArabicText("الموديل"), processArabicText(vehicleModel)],
      [processArabicText("رقم اللوحة"), processArabicText(vehiclePlate)],
      [
        processArabicText("حالة الوقود عند التسليم"),
        processArabicText(fuelStatus),
      ],
      [
        processArabicText("عدد الكيلومترات عند التسليم"),
        processArabicText(kmStart),
      ],
    ];

    autoTable(doc, {
      head: [[processArabicText("البيان"), processArabicText("التفاصيل")]],
      body: vehicleTableData,
      startY: yPos,
      styles: {
        font: arabicFontLoaded ? "Amiri" : "helvetica",
        fontSize: 10,
        cellPadding: 5,
        textColor: [0, 0, 0],
        halign: "right",
      },
      headStyles: {
        fillColor: [245, 245, 245],
        textColor: [0, 0, 0],
        fontStyle: "bold",
        fontSize: 11,
        font: arabicFontLoaded ? "Amiri" : "helvetica",
        halign: "right",
      },
      columnStyles: {
        0: { cellWidth: 85, fontStyle: "bold", halign: "right" },
        1: { cellWidth: 85, halign: "right" },
      },
      margin: { top: yPos, left: marginLeft, right: marginRight },
      theme: "grid",
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;
    addHorizontalRule();

    // Check if we need a new page
    checkPageBreak(50);

    // ===== FOURTH SECTION: Rental Period =====
    doc.setFontSize(13);
    const rentalPeriodTitle = processArabicText("رابعًا: مدة الإيجار");
    setFontForText(doc, rentalPeriodTitle, "bold");
    doc.text(rentalPeriodTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    // Format dates
    const startDate = new Date(booking.startDate);
    const endDate = new Date(booking.endDate);
    const formattedStartDate = `${startDate.getFullYear()}/${String(
      startDate.getMonth() + 1
    ).padStart(2, "0")}/${String(startDate.getDate()).padStart(2, "0")}`;
    const formattedEndDate = `${endDate.getFullYear()}/${String(
      endDate.getMonth() + 1
    ).padStart(2, "0")}/${String(endDate.getDate()).padStart(2, "0")}`;
    const days = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)
    );

    doc.setFontSize(11);
    const startDateLabel = processArabicText("تاريخ بدء الإيجار:");
    // Process the date string with Arabic numbers if needed, but keep the format
    const startDateValue = formattedStartDate; // Keep numeric format for dates
    setFontForText(doc, startDateLabel, "bold");
    doc.text(startDateLabel, rightEdge, yPos, { align: "right" });
    doc.text(
      startDateValue,
      rightEdge - doc.getTextWidth(startDateLabel) - 5,
      yPos,
      { align: "right" }
    );
    yPos += 7;

    const endDateLabel = processArabicText("تاريخ انتهاء الإيجار:");
    const endDateValue = formattedEndDate; // Keep numeric format for dates
    setFontForText(doc, endDateLabel, "bold");
    doc.text(endDateLabel, rightEdge, yPos, { align: "right" });
    doc.text(
      endDateValue,
      rightEdge - doc.getTextWidth(endDateLabel) - 5,
      yPos,
      { align: "right" }
    );
    yPos += 7;

    const rentalDaysLabel = processArabicText("مدة الإيجار (عدد الأيام):");
    const rentalDaysText = `${days} ${days === 1 ? "يوم" : "أيام"}`;
    const rentalDaysValue = processArabicText(rentalDaysText);
    setFontForText(doc, rentalDaysLabel, "bold");
    setFontForText(doc, rentalDaysValue, "bold");
    doc.text(rentalDaysLabel, rightEdge, yPos, { align: "right" });
    doc.text(
      rentalDaysValue,
      rightEdge - doc.getTextWidth(rentalDaysLabel) - 5,
      yPos,
      { align: "right" }
    );
    yPos += 10;

    addHorizontalRule();

    // Check if we need a new page
    checkPageBreak(50);

    // ===== FIFTH SECTION: Payment Terms =====
    doc.setFontSize(13);
    const paymentTitle = processArabicText(
      "خامسًا: المبلغ الإجمالي وشروط الدفع"
    );
    setFontForText(doc, paymentTitle, "bold");
    doc.text(paymentTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    const paymentMethodLabels: Record<string, string> = {
      cash: "نقدي",
      visa: "فيزا",
      electronic: "تحويل إلكتروني",
    };
    const bookingPaymentMethod = (booking as any).paymentMethod;
    const paymentMethod = bookingPaymentMethod
      ? paymentMethodLabels[bookingPaymentMethod] || bookingPaymentMethod
      : "نقدي";

    const totalAmount = booking.totalAmount || 0;
    const deposit = booking.deposit || 0;
    const remainingAmount = totalAmount - deposit;

    const paymentTableData: any[][] = [
      [
        processArabicText("المبلغ الإجمالي"),
        processArabicText(`${totalAmount.toLocaleString()} ريال`),
      ],
      [processArabicText("طريقة الدفع"), processArabicText(paymentMethod)],
      [
        processArabicText("الدفعة المقدمة"),
        processArabicText(`${deposit.toLocaleString()} ريال`),
      ],
      [
        processArabicText("المتبقي"),
        processArabicText(`${remainingAmount.toLocaleString()} ريال`),
      ],
    ];

    autoTable(doc, {
      head: [[processArabicText("البند"), processArabicText("القيمة")]],
      body: paymentTableData,
      startY: yPos,
      styles: {
        font: arabicFontLoaded ? "Amiri" : "helvetica",
        fontSize: 10,
        cellPadding: 5,
        textColor: [0, 0, 0],
        halign: "right",
      },
      headStyles: {
        fillColor: [245, 245, 245],
        textColor: [0, 0, 0],
        fontStyle: "bold",
        fontSize: 11,
        font: arabicFontLoaded ? "Amiri" : "helvetica",
        halign: "right",
      },
      columnStyles: {
        0: { cellWidth: 85, fontStyle: "bold", halign: "right" },
        1: { cellWidth: 85, halign: "right" },
      },
      margin: { top: yPos, left: marginLeft, right: marginRight },
      theme: "grid",
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;
    addHorizontalRule();

    // Check if we need a new page for terms
    checkPageBreak(80);

    // ===== SIXTH SECTION: General Terms and Conditions =====
    doc.setFontSize(13);
    const termsTitle = processArabicText("سادسًا: الالتزامات والشروط العامة");
    setFontForText(doc, termsTitle, "bold");
    doc.text(termsTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    doc.setFontSize(10);
    const terms = [
      "1. يلتزم المستأجر باستخدام المركبة ضمن الحدود القانونية وعدم استخدامها في أي نشاط غير نظامي.",
      "2. يتحمل المستأجر أي ضرر أو مخالفة مرورية تقع خلال فترة الإيجار.",
      "3. لا يجوز قيادة المركبة من قبل أي شخص غير مذكور في العقد.",
      "4. يجب إعادة المركبة بحالتها الأصلية والمحافظة على مستوى الوقود.",
      "5. في حال وقوع حادث – لا قدر الله – يتم إبلاغ المكتب فورًا والالتزام بإجراءات تقرير الحادث.",
      "6. يحق للمكتب حجز مبلغ تأميني لضمان الالتزام بشروط العقد.",
      "7. التأخير عن موعد التسليم يترتب عليه رسوم إضافية وفق سياسة المكتب.",
      "8. يقر المستأجر بصحة جميع المعلومات المذكورة ويتحمل المسؤولية القانونية عن أي بيانات غير صحيحة.",
    ];

    terms.forEach((term) => {
      checkPageBreak(15);
      const termText = processArabicText(term);
      setFontForText(doc, termText);
      const splitTerm = doc.splitTextToSize(termText, contentWidth);
      doc.text(splitTerm, rightEdge, yPos, { align: "right" });
      yPos += splitTerm.length * 5 + 4;
    });

    yPos += 5;
    addHorizontalRule();

    // Check if we need a new page for signatures
    checkPageBreak(60);

    // ===== SEVENTH SECTION: Signatures =====
    doc.setFontSize(13);
    const signaturesTitle = processArabicText("سابعًا: التوقيعات");
    setFontForText(doc, signaturesTitle, "bold");
    doc.text(signaturesTitle, rightEdge, yPos, { align: "right" });
    yPos += 8;

    // First Party Signature
    doc.setFontSize(11);
    const firstPartySignatureTitle = processArabicText(
      "توقيع الطرف الأول (المكتب)"
    );
    setFontForText(doc, firstPartySignatureTitle, "bold");
    doc.text(firstPartySignatureTitle, rightEdge, yPos, { align: "right" });
    yPos += 7;

    const firstPartyNameLabel = processArabicText(
      "الاسم: __________________________"
    );
    setFontForText(doc, firstPartyNameLabel);
    doc.text(firstPartyNameLabel, rightEdge, yPos, { align: "right" });
    yPos += 7;

    const firstPartySignatureLabel = processArabicText(
      "التوقيع: __________________________"
    );
    setFontForText(doc, firstPartySignatureLabel);
    doc.text(firstPartySignatureLabel, rightEdge, yPos, { align: "right" });
    yPos += 10;

    // Second Party Signature
    const secondPartySignatureTitle = processArabicText(
      "توقيع الطرف الثاني (المستأجر)"
    );
    setFontForText(doc, secondPartySignatureTitle, "bold");
    doc.text(secondPartySignatureTitle, rightEdge, yPos, { align: "right" });
    yPos += 7;

    const secondPartyNameLabel = processArabicText(
      "الاسم: __________________________"
    );
    setFontForText(doc, secondPartyNameLabel);
    doc.text(secondPartyNameLabel, rightEdge, yPos, { align: "right" });
    yPos += 7;

    const secondPartySignatureLabel = processArabicText(
      "التوقيع: __________________________"
    );
    setFontForText(doc, secondPartySignatureLabel);
    doc.text(secondPartySignatureLabel, rightEdge, yPos, { align: "right" });
    yPos += 10;

    addHorizontalRule();

    // ===== CLOSING =====
    doc.setFontSize(12);
    const closingTitle = processArabicText("ختامًا");
    setFontForText(doc, closingTitle, "bold");
    doc.text(closingTitle, rightEdge, yPos, { align: "right" });
    yPos += 7;

    const closingText = processArabicText("نسأل الله التوفيق والسداد.");
    setFontForText(doc, closingText);
    doc.text(closingText, rightEdge, yPos, { align: "right" });
    yPos += 7;

    const finalGreeting = processArabicText(
      "والسلام عليكم ورحمة الله وبركاته."
    );
    setFontForText(doc, finalGreeting);
    doc.text(finalGreeting, rightEdge, yPos, { align: "right" });

    // Save the PDF
    const fileName = `contract-${booking.bookingNumber}-${
      new Date().toISOString().split("T")[0]
    }.pdf`;
    doc.save(fileName);
  } catch (error: any) {
    console.error("Error in exportBookingToPDF:", error);
    throw new Error(
      error?.message || "حدث خطأ أثناء إنشاء ملف PDF. يرجى المحاولة مرة أخرى."
    );
  }
}
