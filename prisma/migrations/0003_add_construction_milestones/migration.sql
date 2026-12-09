-- CreateTable
CREATE TABLE "ConstructionMilestone" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "phaseOrder" INTEGER NOT NULL,
    "phaseName" TEXT NOT NULL,
    "percentage" INTEGER NOT NULL DEFAULT 0,
    "statusLabel" TEXT NOT NULL,
    "updateDate" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConstructionMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ConstructionMilestone_propertyId_phaseOrder_idx" ON "ConstructionMilestone"("propertyId", "phaseOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ConstructionMilestone_propertyId_phaseOrder_key" ON "ConstructionMilestone"("propertyId", "phaseOrder");

-- AddForeignKey
ALTER TABLE "ConstructionMilestone" ADD CONSTRAINT "ConstructionMilestone_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
