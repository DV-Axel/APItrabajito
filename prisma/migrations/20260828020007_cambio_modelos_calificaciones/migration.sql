/*
  Warnings:

  - You are about to drop the `Calificacion` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Calificacion" DROP CONSTRAINT "Calificacion_emisorUsuarioId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Calificacion" DROP CONSTRAINT "Calificacion_receptorUsuarioId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Calificacion" DROP CONSTRAINT "Calificacion_solicitudServicioId_fkey";

-- DropTable
DROP TABLE "public"."Calificacion";

-- DropEnum
DROP TYPE "public"."RolPersona";

-- CreateTable
CREATE TABLE "public"."CalificacionWorker" (
    "id" SERIAL NOT NULL,
    "solicitudServicioId" INTEGER NOT NULL,
    "workerId" INTEGER NOT NULL,
    "puntuacion" DOUBLE PRECISION NOT NULL,
    "comentario" TEXT,
    "fechaCalificacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CalificacionWorker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CalificacionSolicitante" (
    "id" SERIAL NOT NULL,
    "solicitudServicioId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "puntuacion" DOUBLE PRECISION NOT NULL,
    "comentario" TEXT,
    "fechaCalificacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CalificacionSolicitante_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."CalificacionWorker" ADD CONSTRAINT "CalificacionWorker_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "public"."workers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CalificacionWorker" ADD CONSTRAINT "CalificacionWorker_solicitudServicioId_fkey" FOREIGN KEY ("solicitudServicioId") REFERENCES "public"."solicitudes_servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CalificacionSolicitante" ADD CONSTRAINT "CalificacionSolicitante_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CalificacionSolicitante" ADD CONSTRAINT "CalificacionSolicitante_solicitudServicioId_fkey" FOREIGN KEY ("solicitudServicioId") REFERENCES "public"."solicitudes_servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
