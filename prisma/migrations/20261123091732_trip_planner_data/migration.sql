-- CreateEnum
CREATE TYPE "Interest" AS ENUM ('NATURE', 'HISTORY', 'ADVENTURE', 'FOOD', 'PHOTOGRAPHY', 'CULTURE', 'RELAXATION');

-- CreateEnum
CREATE TYPE "TravelSource" AS ENUM ('ESTIMATE', 'ROUTING');

-- AlterTable
ALTER TABLE "City" ADD COLUMN     "isStartPoint" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Place" ADD COLUMN     "bestMonths" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
ADD COLUMN     "isStartPoint" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "plannerReviewed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "priority" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "visitMinutes" INTEGER;

-- CreateTable
CREATE TABLE "PlaceInterest" (
    "id" SERIAL NOT NULL,
    "placeId" INTEGER NOT NULL,
    "interest" "Interest" NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 2,

    CONSTRAINT "PlaceInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Restaurant" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameHy" TEXT,
    "cuisineEn" TEXT,
    "cuisineHy" TEXT,
    "cityId" INTEGER NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "priceLevel" INTEGER NOT NULL DEFAULT 2,
    "visitMinutes" INTEGER NOT NULL DEFAULT 60,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Restaurant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelLeg" (
    "id" SERIAL NOT NULL,
    "fromKind" TEXT NOT NULL,
    "fromId" INTEGER NOT NULL,
    "toKind" TEXT NOT NULL,
    "toId" INTEGER NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "driveMinutes" INTEGER NOT NULL,
    "source" "TravelSource" NOT NULL,

    CONSTRAINT "TravelLeg_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Itinerary" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "cityId" INTEGER,
    "durationKey" TEXT NOT NULL,
    "interests" "Interest"[],
    "titleEn" TEXT NOT NULL,
    "titleHy" TEXT,
    "descriptionEn" TEXT,
    "descriptionHy" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Itinerary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItineraryStop" (
    "id" SERIAL NOT NULL,
    "itineraryId" INTEGER NOT NULL,
    "day" INTEGER NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "refId" INTEGER NOT NULL,
    "noteEn" TEXT,
    "noteHy" TEXT,

    CONSTRAINT "ItineraryStop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trip" (
    "id" SERIAL NOT NULL,
    "shareCode" TEXT NOT NULL,
    "editTokenHash" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "durationKey" TEXT NOT NULL,
    "interests" "Interest"[],
    "startKind" TEXT NOT NULL,
    "startRef" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripDay" (
    "id" SERIAL NOT NULL,
    "tripId" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,

    CONSTRAINT "TripDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripStop" (
    "id" SERIAL NOT NULL,
    "tripDayId" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "refId" INTEGER,
    "title" TEXT NOT NULL,
    "visitMinutes" INTEGER NOT NULL,
    "driveMinutes" INTEGER NOT NULL,
    "reason" TEXT,

    CONSTRAINT "TripStop_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlaceInterest_placeId_idx" ON "PlaceInterest"("placeId");

-- CreateIndex
CREATE UNIQUE INDEX "PlaceInterest_placeId_interest_key" ON "PlaceInterest"("placeId", "interest");

-- CreateIndex
CREATE UNIQUE INDEX "Restaurant_slug_key" ON "Restaurant"("slug");

-- CreateIndex
CREATE INDEX "Restaurant_cityId_idx" ON "Restaurant"("cityId");

-- CreateIndex
CREATE UNIQUE INDEX "TravelLeg_fromKind_fromId_toKind_toId_key" ON "TravelLeg"("fromKind", "fromId", "toKind", "toId");

-- CreateIndex
CREATE UNIQUE INDEX "Itinerary_slug_key" ON "Itinerary"("slug");

-- CreateIndex
CREATE INDEX "Itinerary_cityId_idx" ON "Itinerary"("cityId");

-- CreateIndex
CREATE INDEX "ItineraryStop_itineraryId_idx" ON "ItineraryStop"("itineraryId");

-- CreateIndex
CREATE UNIQUE INDEX "Trip_shareCode_key" ON "Trip"("shareCode");

-- CreateIndex
CREATE INDEX "TripDay_tripId_idx" ON "TripDay"("tripId");

-- CreateIndex
CREATE INDEX "TripStop_tripDayId_idx" ON "TripStop"("tripDayId");

-- AddForeignKey
ALTER TABLE "PlaceInterest" ADD CONSTRAINT "PlaceInterest_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Restaurant" ADD CONSTRAINT "Restaurant_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Itinerary" ADD CONSTRAINT "Itinerary_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryStop" ADD CONSTRAINT "ItineraryStop_itineraryId_fkey" FOREIGN KEY ("itineraryId") REFERENCES "Itinerary"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripDay" ADD CONSTRAINT "TripDay_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripStop" ADD CONSTRAINT "TripStop_tripDayId_fkey" FOREIGN KEY ("tripDayId") REFERENCES "TripDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;
