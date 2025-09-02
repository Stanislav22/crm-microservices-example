/*
  Warnings:

  - The values [USER_CREATED,EVENT] on the enum `NotificationCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NotificationCategory_new" AS ENUM ('COMMENT_TAG', 'TASK', 'NEW_USER', 'USER_DISMISSED', 'THANKS', 'GROUP', 'NEWS', 'EVENTS', 'PRIORITY');
ALTER TABLE "notifications" ALTER COLUMN "category" TYPE "NotificationCategory_new" USING ("category"::text::"NotificationCategory_new");
ALTER TYPE "NotificationCategory" RENAME TO "NotificationCategory_old";
ALTER TYPE "NotificationCategory_new" RENAME TO "NotificationCategory";
DROP TYPE "NotificationCategory_old";
COMMIT;
