-- Contact details belong to the assigned User, not to an Entity.
ALTER TABLE "User" ADD COLUMN "phone" TEXT;
ALTER TABLE "Entity" DROP COLUMN IF EXISTS "contactPhone";
