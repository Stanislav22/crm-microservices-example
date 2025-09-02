-- AlterTable
ALTER TABLE "notifications" ALTER COLUMN "triggeredByUserId" DROP NOT NULL,
ALTER COLUMN "triggeredByUserInfo" DROP NOT NULL;
