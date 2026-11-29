-- AlterTable
ALTER TABLE "public"."solicitudes_servicio" ADD COLUMN     "acuerdoRequester" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "acuerdoWorker" BOOLEAN NOT NULL DEFAULT false;
