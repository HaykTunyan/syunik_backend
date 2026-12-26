-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('NEW', 'FORWARDED', 'RESOLVED', 'SPAM');

-- CreateTable
CREATE TABLE "Airport" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameHy" TEXT,
    "cityId" INTEGER,
    "locationEn" TEXT NOT NULL,
    "locationHy" TEXT,
    "addressEn" TEXT NOT NULL,
    "addressHy" TEXT,
    "schedulingPhone" TEXT,
    "email" TEXT,
    "opensAt" TEXT,
    "closesAt" TEXT,
    "openDays" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "hoursNoteEn" TEXT,
    "hoursNoteHy" TEXT,
    "flightsInfoEn" TEXT,
    "flightsInfoHy" TEXT,
    "flightDays" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "flightRoutes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "contactPromptEn" TEXT,
    "contactPromptHy" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "lastVerifiedAt" TIMESTAMP(3),
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Airport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AirportInquiry" (
    "id" SERIAL NOT NULL,
    "airportId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "message" TEXT NOT NULL,
    "travelDate" TIMESTAMP(3),
    "passengers" INTEGER,
    "language" TEXT NOT NULL DEFAULT 'en',
    "source" TEXT NOT NULL DEFAULT 'APP',
    "travelerPublicId" TEXT,
    "consentToShare" BOOLEAN NOT NULL DEFAULT false,
    "consentAt" TIMESTAMP(3),
    "status" "InquiryStatus" NOT NULL DEFAULT 'NEW',
    "teamNotified" BOOLEAN NOT NULL DEFAULT false,
    "forwardedToAirport" BOOLEAN NOT NULL DEFAULT false,
    "adminNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AirportInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Airport_slug_key" ON "Airport"("slug");

-- CreateIndex
CREATE INDEX "AirportInquiry_airportId_createdAt_idx" ON "AirportInquiry"("airportId", "createdAt");

-- CreateIndex
CREATE INDEX "AirportInquiry_status_createdAt_idx" ON "AirportInquiry"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "Airport" ADD CONSTRAINT "Airport_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AirportInquiry" ADD CONSTRAINT "AirportInquiry_airportId_fkey" FOREIGN KEY ("airportId") REFERENCES "Airport"("id") ON DELETE CASCADE ON UPDATE CASCADE;
