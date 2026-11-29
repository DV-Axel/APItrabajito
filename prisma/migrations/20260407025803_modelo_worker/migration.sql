-- CreateTable
CREATE TABLE "public"."workers" (
    "id" SERIAL NOT NULL,
    "tituloProfesional" VARCHAR(100) NOT NULL,
    "descripcionProfesional" TEXT NOT NULL,
    "fotoPerfilUsuario" TEXT,
    "zonasTrabajo" JSONB,
    "diasTrabajo" JSONB,
    "turnosTrabajo" JSONB,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trabajosCompletados" INTEGER NOT NULL DEFAULT 0,
    "fechaRegistroWorker" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "datosExtraWorker" JSONB,
    "usuarioId" INTEGER NOT NULL,

    CONSTRAINT "workers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."servicios_worker" (
    "id" SERIAL NOT NULL,
    "workerId" INTEGER NOT NULL,
    "servicioId" INTEGER NOT NULL,
    "tieneCertificacion" BOOLEAN NOT NULL DEFAULT false,
    "estaActivo" BOOLEAN NOT NULL DEFAULT true,
    "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "servicios_worker_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "workers_usuarioId_key" ON "public"."workers"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "servicios_worker_workerId_servicioId_key" ON "public"."servicios_worker"("workerId", "servicioId");

-- AddForeignKey
ALTER TABLE "public"."workers" ADD CONSTRAINT "workers_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."servicios_worker" ADD CONSTRAINT "servicios_worker_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "public"."workers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."servicios_worker" ADD CONSTRAINT "servicios_worker_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
