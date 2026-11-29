-- CreateEnum
CREATE TYPE "public"."TipoInput" AS ENUM ('text', 'number', 'select', 'radio', 'checkbox', 'file', 'textarea', 'date');

-- CreateTable
CREATE TABLE "public"."PreguntaServicio" (
    "id" SERIAL NOT NULL,
    "pregunta" TEXT NOT NULL,
    "servicioId" INTEGER NOT NULL,
    "tipoInput" "public"."TipoInput" NOT NULL,
    "esObligatoria" BOOLEAN NOT NULL DEFAULT false,
    "ayuda" TEXT,

    CONSTRAINT "PreguntaServicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."OpcionPreguntaServicio" (
    "id" SERIAL NOT NULL,
    "preguntaId" INTEGER NOT NULL,
    "valor" VARCHAR(100) NOT NULL,

    CONSTRAINT "OpcionPreguntaServicio_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."PreguntaServicio" ADD CONSTRAINT "PreguntaServicio_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OpcionPreguntaServicio" ADD CONSTRAINT "OpcionPreguntaServicio_preguntaId_fkey" FOREIGN KEY ("preguntaId") REFERENCES "public"."PreguntaServicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
