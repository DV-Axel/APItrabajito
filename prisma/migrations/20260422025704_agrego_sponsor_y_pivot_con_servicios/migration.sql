-- CreateTable
CREATE TABLE "public"."sponsors" (
    "id" SERIAL NOT NULL,
    "razonSocial" VARCHAR(100) NOT NULL,
    "nombreComercial" VARCHAR(100) NOT NULL,
    "tipoDocumento" TEXT NOT NULL,
    "numeroDocumento" VARCHAR(15) NOT NULL,
    "sitioWeb" VARCHAR(255) NOT NULL,
    "emailEmpresa" VARCHAR(80) NOT NULL,
    "telefonoEmpresa" VARCHAR(20) NOT NULL,
    "calle" VARCHAR(60) NOT NULL,
    "numeroCalle" INTEGER NOT NULL,
    "piso" VARCHAR(10),
    "oficina" VARCHAR(10),
    "codigoPostal" VARCHAR(10) NOT NULL,
    "localidad" VARCHAR(45) NOT NULL,
    "partido" VARCHAR(45) NOT NULL,
    "provincia" VARCHAR(45) NOT NULL,
    "representante" JSONB NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "fotoPerfilSponsor" TEXT,
    "fechaRegistro" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sponsors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."sponsors_servicios" (
    "id" SERIAL NOT NULL,
    "sponsorId" INTEGER NOT NULL,
    "servicioId" INTEGER NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaFin" TIMESTAMP(3),

    CONSTRAINT "sponsors_servicios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sponsors_emailEmpresa_key" ON "public"."sponsors"("emailEmpresa");

-- CreateIndex
CREATE UNIQUE INDEX "sponsors_servicios_sponsorId_servicioId_key" ON "public"."sponsors_servicios"("sponsorId", "servicioId");

-- AddForeignKey
ALTER TABLE "public"."sponsors_servicios" ADD CONSTRAINT "sponsors_servicios_sponsorId_fkey" FOREIGN KEY ("sponsorId") REFERENCES "public"."sponsors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sponsors_servicios" ADD CONSTRAINT "sponsors_servicios_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
