-- AlterTable
ALTER TABLE "Automation"
ADD COLUMN IF NOT EXISTS "requireEmail" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "emailPromptMessage" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "CapturedEmail" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "automationId" TEXT,
    "instagramAccountId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "senderName" TEXT,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CapturedEmail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "CapturedEmail_workspaceId_email_key" ON "CapturedEmail"("workspaceId", "email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CapturedEmail_workspaceId_createdAt_idx" ON "CapturedEmail"("workspaceId", "createdAt");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'CapturedEmail_workspaceId_fkey'
    ) THEN
        ALTER TABLE "CapturedEmail"
        ADD CONSTRAINT "CapturedEmail_workspaceId_fkey"
        FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
