-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "addressHy" TEXT,
ADD COLUMN     "checkInTime" TEXT,
ADD COLUMN     "checkOutTime" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "descriptionEn" TEXT,
ADD COLUMN     "descriptionHy" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "instagram" TEXT,
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "longitude" DOUBLE PRECISION,
ADD COLUMN     "nameHy" TEXT,
ADD COLUMN     "propertyType" TEXT NOT NULL DEFAULT 'HOTEL',
ADD COLUMN     "regionEn" TEXT NOT NULL DEFAULT 'Syunik',
ADD COLUMN     "regionHy" TEXT DEFAULT 'Սյունիք',
ADD COLUMN     "roomsCount" INTEGER,
ADD COLUMN     "shortEn" TEXT,
ADD COLUMN     "shortHy" TEXT,
ADD COLUMN     "slug" TEXT,
ADD COLUMN     "streetEn" TEXT,
ADD COLUMN     "streetHy" TEXT,
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "website" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Hotel_slug_key" ON "Hotel"("slug");

-- CreateIndex
CREATE INDEX "Hotel_published_featured_sortOrder_idx" ON "Hotel"("published", "featured", "sortOrder");

-- CreateIndex
CREATE INDEX "Hotel_stars_score_idx" ON "Hotel"("stars", "score");
