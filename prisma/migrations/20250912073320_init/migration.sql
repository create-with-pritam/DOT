/*
  Warnings:

  - You are about to drop the column `actionState` on the `Analytics` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Analytics" DROP COLUMN "actionState";
