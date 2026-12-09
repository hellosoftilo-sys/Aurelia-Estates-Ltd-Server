-- CreateEnum
CREATE TYPE "InquiryStatus_new" AS ENUM ('NEW', 'VISIT_SCHEDULED', 'NEGOTIATION', 'BOOKED', 'CLOSED');

-- AlterTable
ALTER TABLE "Inquiry" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Inquiry"
  ALTER COLUMN "status" TYPE "InquiryStatus_new"
  USING (
    CASE "status"::text
      WHEN 'CONTACTED' THEN 'VISIT_SCHEDULED'::"InquiryStatus_new"
      ELSE "status"::text::"InquiryStatus_new"
    END
  );
ALTER TABLE "Inquiry" ALTER COLUMN "status" SET DEFAULT 'NEW';

-- DropEnum
DROP TYPE "InquiryStatus";

-- RenameEnum
ALTER TYPE "InquiryStatus_new" RENAME TO "InquiryStatus";

-- AlterTable
ALTER TABLE "Inquiry"
  ADD COLUMN "assignedAdvisor" TEXT,
  ADD COLUMN "followUpDate" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Inquiry_assignedAdvisor_idx" ON "Inquiry"("assignedAdvisor");

-- CreateIndex
CREATE INDEX "Inquiry_followUpDate_idx" ON "Inquiry"("followUpDate");
