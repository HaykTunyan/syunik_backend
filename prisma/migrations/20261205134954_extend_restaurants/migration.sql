-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN     "addressEn" TEXT,
ADD COLUMN     "addressHy" TEXT,
ADD COLUMN     "averageCheckAmd" INTEGER,
ADD COLUMN     "bookingUrl" TEXT,
ADD COLUMN     "cuisines" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "descriptionEn" TEXT,
ADD COLUMN     "descriptionHy" TEXT,
ADD COLUMN     "dietaryOptions" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "instagram" TEXT,
ADD COLUMN     "menuUrl" TEXT,
ADD COLUMN     "openingHours" JSONB,
ADD COLUMN     "openingHoursEn" TEXT,
ADD COLUMN     "openingHoursHy" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "rating" DOUBLE PRECISION,
ADD COLUMN     "reviewCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "shortEn" TEXT,
ADD COLUMN     "shortHy" TEXT,
ADD COLUMN     "signatureDishesEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "signatureDishesHy" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "website" TEXT;

-- CreateIndex
CREATE INDEX "Restaurant_published_featured_sortOrder_idx" ON "Restaurant"("published", "featured", "sortOrder");

-- CreateIndex
CREATE INDEX "Restaurant_priceLevel_idx" ON "Restaurant"("priceLevel");
