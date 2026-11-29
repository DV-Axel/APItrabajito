/*
  Warnings:

  - You are about to drop the `TokenVerificacionCorreo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."TokenVerificacionCorreo" DROP CONSTRAINT "TokenVerificacionCorreo_usuarioId_fkey";

-- DropTable
DROP TABLE "public"."TokenVerificacionCorreo";

-- CreateTable
CREATE TABLE "public"."tokenVerificacionCorreo" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaExpiracion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tokenVerificacionCorreo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tokenVerificacionCorreo_token_key" ON "public"."tokenVerificacionCorreo"("token");

-- CreateIndex
CREATE UNIQUE INDEX "tokenVerificacionCorreo_usuarioId_key" ON "public"."tokenVerificacionCorreo"("usuarioId");

-- AddForeignKey
ALTER TABLE "public"."tokenVerificacionCorreo" ADD CONSTRAINT "tokenVerificacionCorreo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
