/*
  Warnings:

  - You are about to drop the `PreguntaServicio` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `applications` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `job_requests` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `payment_methods` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `products` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sponsor_categories` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sponsor_inventory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sponsor_workers` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sponsors` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `statuses` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `worker_categories` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `workers` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."OpcionPreguntaServicio" DROP CONSTRAINT "OpcionPreguntaServicio_preguntaId_fkey";

-- DropForeignKey
ALTER TABLE "public"."PreguntaServicio" DROP CONSTRAINT "PreguntaServicio_servicioId_fkey";

-- DropForeignKey
ALTER TABLE "public"."applications" DROP CONSTRAINT "applications_jobRequestId_fkey";

-- DropForeignKey
ALTER TABLE "public"."applications" DROP CONSTRAINT "applications_workerId_fkey";

-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_applicationSelectedId_fkey";

-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_paymentMethodId_fkey";

-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_serviceKey_fkey";

-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_statusId_fkey";

-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_usuarioId_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_categories" DROP CONSTRAINT "sponsor_categories_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_categories" DROP CONSTRAINT "sponsor_categories_sponsorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_inventory" DROP CONSTRAINT "sponsor_inventory_productId_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_inventory" DROP CONSTRAINT "sponsor_inventory_sponsorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_workers" DROP CONSTRAINT "sponsor_workers_sponsorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_workers" DROP CONSTRAINT "sponsor_workers_workerId_fkey";

-- DropForeignKey
ALTER TABLE "public"."worker_categories" DROP CONSTRAINT "worker_categories_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "public"."worker_categories" DROP CONSTRAINT "worker_categories_workerId_fkey";

-- DropForeignKey
ALTER TABLE "public"."workers" DROP CONSTRAINT "workers_usuarioId_fkey";

-- DropTable
DROP TABLE "public"."PreguntaServicio";

-- DropTable
DROP TABLE "public"."applications";

-- DropTable
DROP TABLE "public"."job_requests";

-- DropTable
DROP TABLE "public"."payment_methods";

-- DropTable
DROP TABLE "public"."products";

-- DropTable
DROP TABLE "public"."sponsor_categories";

-- DropTable
DROP TABLE "public"."sponsor_inventory";

-- DropTable
DROP TABLE "public"."sponsor_workers";

-- DropTable
DROP TABLE "public"."sponsors";

-- DropTable
DROP TABLE "public"."statuses";

-- DropTable
DROP TABLE "public"."worker_categories";

-- DropTable
DROP TABLE "public"."workers";

-- CreateTable
CREATE TABLE "public"."preguntas_servicio" (
    "id" SERIAL NOT NULL,
    "pregunta" TEXT NOT NULL,
    "servicioId" INTEGER NOT NULL,
    "tipoInput" "public"."TipoInput" NOT NULL,
    "esObligatoria" BOOLEAN NOT NULL DEFAULT false,
    "ayuda" TEXT,

    CONSTRAINT "preguntas_servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."solicitudes_servicio" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(100) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "esUrgente" BOOLEAN NOT NULL DEFAULT false,
    "preguntasEspeccificas" JSONB,
    "fotos" VARCHAR(255)[],
    "desgloseDireccion" JSONB NOT NULL,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "usuarioId" INTEGER NOT NULL,
    "estadoId" INTEGER NOT NULL DEFAULT 1,
    "servicioId" INTEGER NOT NULL,

    CONSTRAINT "solicitudes_servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."estados" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(45) NOT NULL,

    CONSTRAINT "estados_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "estados_nombre_key" ON "public"."estados"("nombre");

-- AddForeignKey
ALTER TABLE "public"."preguntas_servicio" ADD CONSTRAINT "preguntas_servicio_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OpcionPreguntaServicio" ADD CONSTRAINT "OpcionPreguntaServicio_preguntaId_fkey" FOREIGN KEY ("preguntaId") REFERENCES "public"."preguntas_servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."solicitudes_servicio" ADD CONSTRAINT "solicitudes_servicio_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."solicitudes_servicio" ADD CONSTRAINT "solicitudes_servicio_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "public"."estados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."solicitudes_servicio" ADD CONSTRAINT "solicitudes_servicio_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
