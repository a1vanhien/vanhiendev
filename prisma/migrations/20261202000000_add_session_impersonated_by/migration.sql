-- Add the `impersonatedBy` column required by the better-auth `admin` plugin.
--
-- The plugin records which admin started an impersonated session, so an
-- impersonated session can always be traced back to its initiator.

-- AlterTable
ALTER TABLE "session" ADD COLUMN IF NOT EXISTS "impersonatedBy" TEXT;
