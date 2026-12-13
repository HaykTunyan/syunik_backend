-- CreateEnum
CREATE TYPE "FavoriteTargetType" AS ENUM ('PLACE', 'CITY', 'RESTAURANT', 'HOTEL', 'CURATED_TRIP');

-- CreateTable
CREATE TABLE "Traveler" (
    "id" SERIAL NOT NULL,
    "clientId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "bio" TEXT,
    "homeCity" TEXT,
    "preferredLang" TEXT NOT NULL DEFAULT 'en',
    "preferredPace" TEXT NOT NULL DEFAULT 'BALANCED',
    "preferredInterests" "Interest"[] DEFAULT ARRAY[]::"Interest"[],
    "dietaryPreferences" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "budgetLevel" INTEGER,
    "notificationsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "marketingOptIn" BOOLEAN NOT NULL DEFAULT false,
    "distanceUnit" TEXT NOT NULL DEFAULT 'km',
    "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Traveler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelerSession" (
    "id" SERIAL NOT NULL,
    "travelerId" INTEGER NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "deviceName" TEXT,
    "platform" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TravelerSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelerFavorite" (
    "id" SERIAL NOT NULL,
    "travelerId" INTEGER NOT NULL,
    "targetType" "FavoriteTargetType" NOT NULL,
    "targetId" INTEGER NOT NULL,
    "targetSlug" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TravelerFavorite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelerVisitedPlace" (
    "id" SERIAL NOT NULL,
    "travelerId" INTEGER NOT NULL,
    "placeId" INTEGER NOT NULL,
    "visitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rating" INTEGER,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TravelerVisitedPlace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelerRecentlyViewed" (
    "id" SERIAL NOT NULL,
    "travelerId" INTEGER NOT NULL,
    "targetType" "FavoriteTargetType" NOT NULL,
    "targetId" INTEGER NOT NULL,
    "targetSlug" TEXT NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TravelerRecentlyViewed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelerPushDevice" (
    "id" SERIAL NOT NULL,
    "travelerId" INTEGER NOT NULL,
    "token" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "deviceId" TEXT,
    "appVersion" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TravelerPushDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Traveler_clientId_key" ON "Traveler"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "TravelerSession_refreshTokenHash_key" ON "TravelerSession"("refreshTokenHash");

-- CreateIndex
CREATE INDEX "TravelerSession_travelerId_idx" ON "TravelerSession"("travelerId");

-- CreateIndex
CREATE INDEX "TravelerSession_expiresAt_idx" ON "TravelerSession"("expiresAt");

-- CreateIndex
CREATE INDEX "TravelerFavorite_travelerId_createdAt_idx" ON "TravelerFavorite"("travelerId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "TravelerFavorite_travelerId_targetType_targetId_key" ON "TravelerFavorite"("travelerId", "targetType", "targetId");

-- CreateIndex
CREATE INDEX "TravelerVisitedPlace_travelerId_visitedAt_idx" ON "TravelerVisitedPlace"("travelerId", "visitedAt");

-- CreateIndex
CREATE INDEX "TravelerVisitedPlace_placeId_idx" ON "TravelerVisitedPlace"("placeId");

-- CreateIndex
CREATE UNIQUE INDEX "TravelerVisitedPlace_travelerId_placeId_key" ON "TravelerVisitedPlace"("travelerId", "placeId");

-- CreateIndex
CREATE INDEX "TravelerRecentlyViewed_travelerId_viewedAt_idx" ON "TravelerRecentlyViewed"("travelerId", "viewedAt");

-- CreateIndex
CREATE UNIQUE INDEX "TravelerRecentlyViewed_travelerId_targetType_targetId_key" ON "TravelerRecentlyViewed"("travelerId", "targetType", "targetId");

-- CreateIndex
CREATE UNIQUE INDEX "TravelerPushDevice_token_key" ON "TravelerPushDevice"("token");

-- CreateIndex
CREATE INDEX "TravelerPushDevice_travelerId_active_idx" ON "TravelerPushDevice"("travelerId", "active");

-- AddForeignKey
ALTER TABLE "TravelerSession" ADD CONSTRAINT "TravelerSession_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "Traveler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelerFavorite" ADD CONSTRAINT "TravelerFavorite_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "Traveler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelerVisitedPlace" ADD CONSTRAINT "TravelerVisitedPlace_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "Traveler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelerVisitedPlace" ADD CONSTRAINT "TravelerVisitedPlace_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelerRecentlyViewed" ADD CONSTRAINT "TravelerRecentlyViewed_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "Traveler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelerPushDevice" ADD CONSTRAINT "TravelerPushDevice_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "Traveler"("id") ON DELETE CASCADE ON UPDATE CASCADE;
