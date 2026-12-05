-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN     "priceRange" TEXT,
ADD COLUMN     "regionEn" TEXT NOT NULL DEFAULT 'Syunik',
ADD COLUMN     "regionHy" TEXT DEFAULT 'Սյունիք',
ADD COLUMN     "streetEn" TEXT,
ADD COLUMN     "streetHy" TEXT;
