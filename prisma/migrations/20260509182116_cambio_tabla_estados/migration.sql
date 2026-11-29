/*
  Warnings:

  - You are about to drop the column `fotoPerfilUsuario` on the `workers` table. All the data in the column will be lost.
  - You are about to drop the `estados_sponsor_worker` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `estadoId` to the `workers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fotoPerfilWorker` to the `workers` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."sponsors_workers" DROP CONSTRAINT "sponsors_workers_estadoId_fkey";

-- AlterTable
ALTER TABLE "public"."workers" DROP COLUMN "fotoPerfilUsuario",
ADD COLUMN     "estadoId" INTEGER NOT NULL,
ADD COLUMN     "fotoPerfilWorker" TEXT NOT NULL;

-- DropTable
DROP TABLE "public"."estados_sponsor_worker";

-- AddForeignKey
ALTER TABLE "public"."workers" ADD CONSTRAINT "workers_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "public"."estados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sponsors_workers" ADD CONSTRAINT "sponsors_workers_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "public"."estados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
