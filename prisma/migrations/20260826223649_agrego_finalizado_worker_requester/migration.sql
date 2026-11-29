-- AlterTable
ALTER TABLE "public"."solicitudes_servicio" ADD COLUMN     "finalizadoRequester" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "finalizadoWorker" BOOLEAN NOT NULL DEFAULT false;
