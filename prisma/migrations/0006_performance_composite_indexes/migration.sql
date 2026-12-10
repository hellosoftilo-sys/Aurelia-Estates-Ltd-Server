-- Property composite & sort indexes
CREATE INDEX IF NOT EXISTS "Property_createdAt_idx" ON "Property"("createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Property_isFeatured_createdAt_idx" ON "Property"("isFeatured", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Property_status_type_isFeatured_createdAt_idx" ON "Property"("status", "type", "isFeatured", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Property_type_location_status_idx" ON "Property"("type", "location", "status");

-- Inquiry visit scheduling, search & pipeline sort indexes
CREATE INDEX IF NOT EXISTS "Inquiry_visitDate_idx" ON "Inquiry"("visitDate");
CREATE INDEX IF NOT EXISTS "Inquiry_phone_idx" ON "Inquiry"("phone");
CREATE INDEX IF NOT EXISTS "Inquiry_status_createdAt_idx" ON "Inquiry"("status", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Inquiry_status_visitDate_idx" ON "Inquiry"("status", "visitDate");
CREATE INDEX IF NOT EXISTS "Inquiry_status_followUpDate_idx" ON "Inquiry"("status", "followUpDate");

-- Invoice ledger & unit-allocation sync composite indexes
CREATE INDEX IF NOT EXISTS "Invoice_status_createdAt_idx" ON "Invoice"("status", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "Invoice_inquiryId_status_idx" ON "Invoice"("inquiryId", "status");
CREATE INDEX IF NOT EXISTS "Invoice_propertyId_unitCode_status_idx" ON "Invoice"("propertyId", "unitCode", "status");

-- PropertyUnit matrix sort & availability rollup indexes
CREATE INDEX IF NOT EXISTS "PropertyUnit_propertyId_floorNumber_unitCode_idx" ON "PropertyUnit"("propertyId", "floorNumber" DESC, "unitCode");
CREATE INDEX IF NOT EXISTS "PropertyUnit_propertyId_status_idx" ON "PropertyUnit"("propertyId", "status");
