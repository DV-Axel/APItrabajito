-- CreateTable
CREATE TABLE "public"."tokens_verificacion_correo_sponsor" (
    "id" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "sponsorId" INTEGER NOT NULL,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaExpiracion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tokens_verificacion_correo_sponsor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tokens_verificacion_correo_sponsor_token_key" ON "public"."tokens_verificacion_correo_sponsor"("token");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_verificacion_correo_sponsor_sponsorId_key" ON "public"."tokens_verificacion_correo_sponsor"("sponsorId");

-- AddForeignKey
ALTER TABLE "public"."tokens_verificacion_correo_sponsor" ADD CONSTRAINT "tokens_verificacion_correo_sponsor_sponsorId_fkey" FOREIGN KEY ("sponsorId") REFERENCES "public"."sponsors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
