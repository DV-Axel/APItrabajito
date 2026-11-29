-- AlterTable
ALTER TABLE "public"."servicios_worker" ALTER COLUMN "estaActivo" SET DEFAULT false;

-- CreateTable
CREATE TABLE "public"."postulaciones" (
    "id" SERIAL NOT NULL,
    "workerId" INTEGER NOT NULL,
    "solicitudServicioId" INTEGER NOT NULL,
    "fechaPostulacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "presupuestoPropuesto" DOUBLE PRECISION NOT NULL,
    "fechaPropuesta" TIMESTAMP(3) NOT NULL,
    "fechaAlternativa" TIMESTAMP(3),
    "mensaje" TEXT,
    "tiempoEstimado" TEXT,
    "incluyeMateriales" BOOLEAN,
    "garantia" TEXT,
    "estadoId" INTEGER NOT NULL DEFAULT 12,

    CONSTRAINT "postulaciones_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."postulaciones" ADD CONSTRAINT "postulaciones_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "public"."workers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."postulaciones" ADD CONSTRAINT "postulaciones_solicitudServicioId_fkey" FOREIGN KEY ("solicitudServicioId") REFERENCES "public"."solicitudes_servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."postulaciones" ADD CONSTRAINT "postulaciones_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "public"."estados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
