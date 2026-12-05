-- CreateTable
CREATE TABLE "CuratedTrip" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleHy" TEXT,
    "subtitleEn" TEXT,
    "subtitleHy" TEXT,
    "descriptionEn" TEXT NOT NULL,
    "descriptionHy" TEXT,
    "image" TEXT,
    "timeAvailable" TEXT NOT NULL,
    "durationHours" DOUBLE PRECISION NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "interests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "cityId" INTEGER,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CuratedTrip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CuratedTripStop" (
    "id" SERIAL NOT NULL,
    "tripId" INTEGER NOT NULL,
    "placeId" INTEGER,
    "customNameEn" TEXT,
    "customNameHy" TEXT,
    "dayNumber" INTEGER NOT NULL DEFAULT 1,
    "stopOrder" INTEGER NOT NULL,
    "recommendedDurationMin" INTEGER NOT NULL DEFAULT 60,
    "travelFromPrevKm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "travelFromPrevMin" INTEGER NOT NULL DEFAULT 0,
    "noteEn" TEXT,
    "noteHy" TEXT,

    CONSTRAINT "CuratedTripStop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedTrip" (
    "id" SERIAL NOT NULL,
    "shareCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "timeAvailable" TEXT NOT NULL,
    "interests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "pace" TEXT NOT NULL DEFAULT 'BALANCED',
    "startName" TEXT NOT NULL,
    "startLatitude" DOUBLE PRECISION,
    "startLongitude" DOUBLE PRECISION,
    "totalDistanceKm" DOUBLE PRECISION NOT NULL,
    "estimatedDurationMin" INTEGER NOT NULL,
    "itinerary" JSONB NOT NULL,
    "userId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedTrip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CuratedTrip_slug_key" ON "CuratedTrip"("slug");

-- CreateIndex
CREATE INDEX "CuratedTrip_cityId_idx" ON "CuratedTrip"("cityId");

-- CreateIndex
CREATE INDEX "CuratedTripStop_tripId_idx" ON "CuratedTripStop"("tripId");

-- CreateIndex
CREATE INDEX "CuratedTripStop_placeId_idx" ON "CuratedTripStop"("placeId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedTrip_shareCode_key" ON "SavedTrip"("shareCode");

-- CreateIndex
CREATE INDEX "SavedTrip_shareCode_idx" ON "SavedTrip"("shareCode");

-- CreateIndex
CREATE INDEX "SavedTrip_userId_idx" ON "SavedTrip"("userId");

-- AddForeignKey
ALTER TABLE "CuratedTrip" ADD CONSTRAINT "CuratedTrip_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CuratedTripStop" ADD CONSTRAINT "CuratedTripStop_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "CuratedTrip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CuratedTripStop" ADD CONSTRAINT "CuratedTripStop_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedTrip" ADD CONSTRAINT "SavedTrip_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
