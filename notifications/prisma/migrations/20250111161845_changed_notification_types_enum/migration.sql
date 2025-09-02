/*
  Warnings:

  - The values [NEW_USER] on the enum `NotificationCategory` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `general_settings` to the `notification_settings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NotificationCategory_new" AS ENUM ('COMMENT_TAG', 'TASK', 'USER_CREATED', 'USER_DISMISSED', 'THANKS', 'GROUP', 'NEWS', 'EVENT', 'PRIORITY');
ALTER TABLE "notifications" ALTER COLUMN "category" TYPE "NotificationCategory_new" USING ("category"::text::"NotificationCategory_new");
ALTER TYPE "NotificationCategory" RENAME TO "NotificationCategory_old";
ALTER TYPE "NotificationCategory_new" RENAME TO "NotificationCategory";
DROP TYPE "NotificationCategory_old";
COMMIT;

-- AlterTable
ALTER TABLE "notification_settings" ADD COLUMN     "general_settings" JSONB NOT NULL;
