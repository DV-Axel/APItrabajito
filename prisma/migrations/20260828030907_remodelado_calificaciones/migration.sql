/*
  Warnings:

  - You are about to drop the column `calificacion` on the `postulaciones` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[solicitudServicioId,workerId]` on the table `CalificacionWorker` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."postulaciones" DROP COLUMN "calificacion";

-- CreateIndex
CREATE UNIQUE INDEX "CalificacionWorker_solicitudServicioId_workerId_key" ON "public"."CalificacionWorker"("solicitudServicioId", "workerId");
