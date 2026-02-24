/*
  Warnings:

  - You are about to drop the column `createdId` on the `SupportTicket` table. All the data in the column will be lost.
  - Added the required column `createdById` to the `SupportTicket` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SupportTicket" DROP CONSTRAINT "SupportTicket_createdId_fkey";

-- AlterTable
ALTER TABLE "SupportTicket" DROP COLUMN "createdId",
ADD COLUMN     "createdById" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "SupportTicket" ADD CONSTRAINT "SupportTicket_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
