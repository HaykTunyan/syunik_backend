-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO', 'AUDIO', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "MediaRole" AS ENUM ('COVER', 'GALLERY', 'THUMBNAIL', 'MENU', 'MAP', 'PROFILE', 'OTHER');

-- CreateEnum
CREATE TYPE "MediaEntityType" AS ENUM ('CITY', 'PLACE', 'RESTAURANT', 'HOTEL', 'PRODUCT', 'TRIP', 'USER', 'HISTORY', 'ROAD', 'OTHER');

-- CreateTable
CREATE TABLE "Media" (
    "id" SERIAL NOT NULL,
    "type" "MediaType" NOT NULL,
    "filename" TEXT NOT NULL,
    "originalFilename" TEXT,
    "url" TEXT NOT NULL,
    "mimeType" TEXT,
    "storageKey" TEXT,
    "size" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "duration" INTEGER,
    "alt" TEXT,
    "caption" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAttachment" (
    "id" SERIAL NOT NULL,
    "mediaId" INTEGER NOT NULL,
    "entityType" "MediaEntityType" NOT NULL,
    "entityId" INTEGER NOT NULL,
    "role" "MediaRole" NOT NULL DEFAULT 'GALLERY',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MediaAttachment_entityType_entityId_idx" ON "MediaAttachment"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "MediaAttachment_entityType_entityId_role_sortOrder_idx" ON "MediaAttachment"("entityType", "entityId", "role", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAttachment_mediaId_entityType_entityId_key" ON "MediaAttachment"("mediaId", "entityType", "entityId");

-- AddForeignKey
ALTER TABLE "MediaAttachment" ADD CONSTRAINT "MediaAttachment_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
