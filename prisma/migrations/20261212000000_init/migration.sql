CREATE TYPE "Role" AS ENUM ('ADMIN', 'MANAGER', 'SALES');
CREATE TYPE "EntityType" AS ENUM ('GOVERNMENT', 'COMPANY', 'EDUCATION', 'ORGANIZATION');
CREATE TYPE "Segment" AS ENUM ('B2G', 'B2B');
CREATE TYPE "ActivityStatus" AS ENUM ('NOT_VISITED', 'VISITED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'SALES',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "image" TEXT,
  "imagePath" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Entity" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "type" "EntityType" NOT NULL,
  "segment" "Segment" NOT NULL,
  "region" TEXT NOT NULL,
  "address" TEXT,
  "contactName" TEXT,
  "contactEmail" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Entity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Activity" (
  "id" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "assignedToId" TEXT NOT NULL,
  "createdById" TEXT NOT NULL,
  "visitDate" TIMESTAMP(3) NOT NULL,
  "status" "ActivityStatus" NOT NULL DEFAULT 'NOT_VISITED',
  "notes" TEXT,
  "visitedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_isActive_idx" ON "User"("role", "isActive");
CREATE UNIQUE INDEX "Entity_name_type_key" ON "Entity"("name", "type");
CREATE INDEX "Entity_name_idx" ON "Entity"("name");
CREATE INDEX "Entity_segment_isActive_idx" ON "Entity"("segment", "isActive");
CREATE INDEX "Activity_assignedToId_visitDate_idx" ON "Activity"("assignedToId", "visitDate");
CREATE INDEX "Activity_entityId_visitDate_idx" ON "Activity"("entityId", "visitDate");
CREATE INDEX "Activity_status_visitDate_idx" ON "Activity"("status", "visitDate");

ALTER TABLE "Activity" ADD CONSTRAINT "Activity_entityId_fkey"
  FOREIGN KEY ("entityId") REFERENCES "Entity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_assignedToId_fkey"
  FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
