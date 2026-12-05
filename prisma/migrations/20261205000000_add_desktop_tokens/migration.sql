-- Desktop application support (Hien-monitor).
--
-- `desktop_token` stores one row per access token handed to the desktop
-- client. The `tokenId` column matches the `jti` claim of the issued JWT, so
-- a token can be revoked (or expire) server-side even though the JWT itself
-- has not expired.
--
-- `app_entitlement` stores the per-user, per-application tier. The desktop
-- client sends `?app=hien-monitor` and the server answers with the tier found
-- here.

-- CreateTable
CREATE TABLE IF NOT EXISTS "desktop_token" (
    "id" TEXT NOT NULL,
    "tokenId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "app" TEXT NOT NULL,
    "state" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "desktop_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "app_entitlement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "app" TEXT NOT NULL,
    "tier" TEXT NOT NULL DEFAULT 'FREE',
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_entitlement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "desktop_token_tokenId_key" ON "desktop_token"("tokenId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "desktop_token_userId_idx" ON "desktop_token"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "desktop_token_app_idx" ON "desktop_token"("app");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "desktop_token_expiresAt_idx" ON "desktop_token"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "app_entitlement_userId_app_key" ON "app_entitlement"("userId", "app");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "app_entitlement_app_idx" ON "app_entitlement"("app");

-- AddForeignKey
ALTER TABLE "desktop_token" ADD CONSTRAINT "desktop_token_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app_entitlement" ADD CONSTRAINT "app_entitlement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
