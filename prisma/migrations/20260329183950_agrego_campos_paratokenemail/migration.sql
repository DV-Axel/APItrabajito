-- CreateTable
CREATE TABLE "public"."TokenVerificacionCorreo" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaExpiracion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TokenVerificacionCorreo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TokenVerificacionCorreo_token_key" ON "public"."TokenVerificacionCorreo"("token");

-- CreateIndex
CREATE UNIQUE INDEX "TokenVerificacionCorreo_usuarioId_key" ON "public"."TokenVerificacionCorreo"("usuarioId");

-- AddForeignKey
ALTER TABLE "public"."TokenVerificacionCorreo" ADD CONSTRAINT "TokenVerificacionCorreo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
