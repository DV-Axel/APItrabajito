-- CreateEnum
CREATE TYPE "public"."RolPersona" AS ENUM ('SOLICITANTE', 'WORKER');

-- CreateTable
CREATE TABLE "public"."Calificacion" (
    "id" SERIAL NOT NULL,
    "solicitudServicioId" INTEGER NOT NULL,
    "emisorUsuarioId" INTEGER NOT NULL,
    "receptorUsuarioId" INTEGER NOT NULL,
    "rolEmisor" "public"."RolPersona" NOT NULL,
    "rolReceptor" "public"."RolPersona" NOT NULL,
    "puntuacion" DOUBLE PRECISION NOT NULL,
    "comentario" TEXT,
    "fechaCalificacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Calificacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Calificacion_solicitudServicioId_emisorUsuarioId_key" ON "public"."Calificacion"("solicitudServicioId", "emisorUsuarioId");

-- AddForeignKey
ALTER TABLE "public"."Calificacion" ADD CONSTRAINT "Calificacion_solicitudServicioId_fkey" FOREIGN KEY ("solicitudServicioId") REFERENCES "public"."solicitudes_servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Calificacion" ADD CONSTRAINT "Calificacion_emisorUsuarioId_fkey" FOREIGN KEY ("emisorUsuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Calificacion" ADD CONSTRAINT "Calificacion_receptorUsuarioId_fkey" FOREIGN KEY ("receptorUsuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
