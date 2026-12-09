-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'SENT', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED');

-- AlterTable
ALTER TABLE "Inquiry"
  ADD COLUMN "source" TEXT NOT NULL DEFAULT 'Website',
  ADD COLUMN "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
  ADD COLUMN "budgetBdt" DOUBLE PRECISION,
  ADD COLUMN "unitInterest" TEXT;

-- CreateTable
CREATE TABLE "Invoice" (
  "id" TEXT NOT NULL,
  "invoiceNumber" TEXT NOT NULL,
  "inquiryId" TEXT,
  "propertyId" TEXT,
  "clientName" TEXT NOT NULL,
  "clientPhone" TEXT NOT NULL,
  "clientEmail" TEXT,
  "clientAddress" TEXT,
  "projectTitle" TEXT NOT NULL,
  "unitCode" TEXT,
  "issueDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dueDate" TIMESTAMP(3) NOT NULL,
  "items" JSONB NOT NULL,
  "subtotalBdt" DOUBLE PRECISION NOT NULL,
  "discountBdt" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "taxPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "taxAmountBdt" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "totalBdt" DOUBLE PRECISION NOT NULL,
  "paidBdt" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "status" "InvoiceStatus" NOT NULL DEFAULT 'SENT',
  "paymentMethod" TEXT,
  "paymentRef" TEXT,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Inquiry_priority_idx" ON "Inquiry"("priority");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_invoiceNumber_key" ON "Invoice"("invoiceNumber");

-- CreateIndex
CREATE INDEX "Invoice_status_idx" ON "Invoice"("status");

-- CreateIndex
CREATE INDEX "Invoice_inquiryId_idx" ON "Invoice"("inquiryId");

-- CreateIndex
CREATE INDEX "Invoice_propertyId_idx" ON "Invoice"("propertyId");

-- CreateIndex
CREATE INDEX "Invoice_dueDate_idx" ON "Invoice"("dueDate");

-- CreateIndex
CREATE INDEX "Invoice_createdAt_idx" ON "Invoice"("createdAt");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "Inquiry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE SET NULL ON UPDATE CASCADE;
