-- AlterTable
ALTER TABLE "public"."solicitudes_servicio" ADD COLUMN     "requesterCalificado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "workerCalificado" BOOLEAN NOT NULL DEFAULT false;
