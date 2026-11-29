/*
  Warnings:

  - A unique constraint covering the columns `[postulacionSeleccionadaId]` on the table `solicitudes_servicio` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."solicitudes_servicio" ADD COLUMN     "postulacionSeleccionadaId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "solicitudes_servicio_postulacionSeleccionadaId_key" ON "public"."solicitudes_servicio"("postulacionSeleccionadaId");

-- AddForeignKey
ALTER TABLE "public"."solicitudes_servicio" ADD CONSTRAINT "solicitudes_servicio_postulacionSeleccionadaId_fkey" FOREIGN KEY ("postulacionSeleccionadaId") REFERENCES "public"."postulaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;
