/*
  Warnings:

  - You are about to drop the `OpcionPreguntaServicio` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tokenVerificacionCorreo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."OpcionPreguntaServicio" DROP CONSTRAINT "OpcionPreguntaServicio_preguntaId_fkey";

-- DropForeignKey
ALTER TABLE "public"."tokenVerificacionCorreo" DROP CONSTRAINT "tokenVerificacionCorreo_usuarioId_fkey";

-- DropTable
DROP TABLE "public"."OpcionPreguntaServicio";

-- DropTable
DROP TABLE "public"."tokenVerificacionCorreo";

-- CreateTable
CREATE TABLE "public"."opciones_pregunta_servicio" (
    "id" SERIAL NOT NULL,
    "preguntaId" INTEGER NOT NULL,
    "valor" VARCHAR(100) NOT NULL,

    CONSTRAINT "opciones_pregunta_servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tokens_verificacion_correo" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaExpiracion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tokens_verificacion_correo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tokens_verificacion_correo_token_key" ON "public"."tokens_verificacion_correo"("token");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_verificacion_correo_usuarioId_key" ON "public"."tokens_verificacion_correo"("usuarioId");

-- AddForeignKey
ALTER TABLE "public"."opciones_pregunta_servicio" ADD CONSTRAINT "opciones_pregunta_servicio_preguntaId_fkey" FOREIGN KEY ("preguntaId") REFERENCES "public"."preguntas_servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tokens_verificacion_correo" ADD CONSTRAINT "tokens_verificacion_correo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
