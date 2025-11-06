-- CreateTable
CREATE TABLE "Kudo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "objectId" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "receiver" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" BIGINT NOT NULL,
    "expiresAt" BIGINT,
    "expired" BOOLEAN NOT NULL DEFAULT false
);

-- CreateIndex
CREATE UNIQUE INDEX "Kudo_objectId_key" ON "Kudo"("objectId");

-- CreateIndex
CREATE INDEX "Kudo_sender_idx" ON "Kudo"("sender");

-- CreateIndex
CREATE INDEX "Kudo_receiver_idx" ON "Kudo"("receiver");

-- CreateIndex
CREATE INDEX "Kudo_expired_idx" ON "Kudo"("expired");

-- CreateIndex
CREATE INDEX "Kudo_createdAt_idx" ON "Kudo"("createdAt");
