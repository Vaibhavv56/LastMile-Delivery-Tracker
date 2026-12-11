ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "pickupLatitude" DOUBLE PRECISION;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "pickupLongitude" DOUBLE PRECISION;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "dropLatitude" DOUBLE PRECISION;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "dropLongitude" DOUBLE PRECISION;

UPDATE "Order" AS o
SET
  "pickupLatitude" = a."latitude",
  "pickupLongitude" = a."longitude"
FROM "Area" AS a
WHERE o."pickupLatitude" IS NULL
  AND a."pincode" = o."pickupPincode"
  AND a."latitude" IS NOT NULL
  AND a."longitude" IS NOT NULL;

UPDATE "Order" AS o
SET
  "dropLatitude" = a."latitude",
  "dropLongitude" = a."longitude"
FROM "Area" AS a
WHERE o."dropLatitude" IS NULL
  AND a."pincode" = o."dropPincode"
  AND a."latitude" IS NOT NULL
  AND a."longitude" IS NOT NULL;
