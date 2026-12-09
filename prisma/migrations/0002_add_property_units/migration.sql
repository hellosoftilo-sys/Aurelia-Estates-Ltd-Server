-- CreateEnum
CREATE TYPE "UnitStatus" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD');

-- CreateTable
CREATE TABLE "PropertyUnit" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "floorNumber" INTEGER NOT NULL,
    "floorLabel" TEXT NOT NULL,
    "unitCode" TEXT NOT NULL,
    "unitType" TEXT NOT NULL,
    "sizeSqft" INTEGER NOT NULL,
    "sizeLabel" TEXT NOT NULL,
    "facing" TEXT NOT NULL,
    "bedrooms" INTEGER,
    "bathrooms" INTEGER,
    "parkingBays" INTEGER NOT NULL DEFAULT 2,
    "pricePerSqft" INTEGER,
    "totalPriceBdt" DOUBLE PRECISION,
    "priceLabel" TEXT NOT NULL,
    "status" "UnitStatus" NOT NULL DEFAULT 'AVAILABLE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PropertyUnit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PropertyUnit_propertyId_floorNumber_idx" ON "PropertyUnit"("propertyId", "floorNumber");

-- CreateIndex
CREATE INDEX "PropertyUnit_status_idx" ON "PropertyUnit"("status");

-- CreateIndex
CREATE UNIQUE INDEX "PropertyUnit_propertyId_unitCode_key" ON "PropertyUnit"("propertyId", "unitCode");

-- AddForeignKey
ALTER TABLE "PropertyUnit" ADD CONSTRAINT "PropertyUnit_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE;
