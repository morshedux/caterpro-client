"use client";
import { formatDate } from "./utils";

const money = (n) => `BDT ${Number(n || 0).toLocaleString("en-IN")}`;

/** Generates a booking quotation / invoice PDF on the client */
export async function downloadBookingPdf(b) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const doc = new jsPDF();
  const W = doc.internal.pageSize.getWidth();
  const paid = b.paymentStatus === "paid";

  doc.setFillColor(35, 28, 24);
  doc.rect(0, 0, W, 34, "F");
  doc.setTextColor(255, 248, 241);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("CaterPro", 14, 20);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(paid ? "PAYMENT RECEIPT" : "CATERING QUOTATION", W - 14, 15, { align: "right" });
  doc.text(`Ref: ${String(b._id).slice(-8).toUpperCase()}`, W - 14, 22, { align: "right" });
  doc.text(`Issued: ${formatDate(new Date())}`, W - 14, 28, { align: "right" });

  doc.setTextColor(31, 26, 23);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Billed to", 14, 46);
  doc.text("Caterer", W / 2, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text([b.customerName || "", b.customerEmail || "", b.contactPhone || ""], 14, 52);
  doc.text([b.manager?.business?.name || b.managerName || "", b.manager?.business?.phone || "", b.manager?.email || ""], W / 2, 52);

  autoTable(doc, {
    startY: 72,
    head: [["Event details", ""]],
    body: [
      ["Package", b.packageSnapshot?.name],
      ["Event type", b.eventType],
      ["Event date", `${formatDate(b.eventDate)} at ${b.eventTime || ""}`],
      ["Venue", b.location],
      ["Guests", String(b.guestCount)],
      ["Status", b.status.replace("_", " ").toUpperCase()],
    ],
    theme: "grid",
    headStyles: { fillColor: [180, 68, 30] },
    columnStyles: { 0: { cellWidth: 45, fontStyle: "bold" } },
    styles: { fontSize: 9.5 },
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [["Included menu", "Category"]],
    body: (b.packageSnapshot?.menuItems || []).map((m) => [m.name, m.foodCategory]),
    theme: "striped",
    headStyles: { fillColor: [47, 74, 52] },
    styles: { fontSize: 9 },
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    body: [
      ["Price per person", money(b.pricePerPerson)],
      ["Guests", `x ${b.guestCount}`],
      ["Total amount", money(b.totalAmount)],
      ["Payment status", paid ? `PAID (${b.transactionId || ""})` : "Due after event completion"],
    ],
    theme: "plain",
    styles: { fontSize: 10.5 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 60 }, 1: { halign: "right" } },
    margin: { left: W / 2 - 10 },
  });

  doc.setFontSize(8.5);
  doc.setTextColor(120);
  doc.text(
    "Fixed package pricing: total = price per person x guests. Full payment is made online after the event is completed.",
    14,
    doc.internal.pageSize.getHeight() - 12
  );
  doc.save(`CaterPro-${paid ? "receipt" : "quotation"}-${String(b._id).slice(-6)}.pdf`);
}
