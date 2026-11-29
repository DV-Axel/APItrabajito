-- CreateTable
CREATE TABLE "public"."sponsors_workers" (
    "id" SERIAL NOT NULL,
    "sponsorId" INTEGER NOT NULL,
    "workerId" INTEGER NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaFin" TIMESTAMP(3),
    "estadoId" INTEGER NOT NULL,

    CONSTRAINT "sponsors_workers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."estados_sponsor_worker" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(45) NOT NULL,

    CONSTRAINT "estados_sponsor_worker_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sponsors_workers_sponsorId_workerId_key" ON "public"."sponsors_workers"("sponsorId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "estados_sponsor_worker_nombre_key" ON "public"."estados_sponsor_worker"("nombre");

-- AddForeignKey
ALTER TABLE "public"."sponsors_workers" ADD CONSTRAINT "sponsors_workers_sponsorId_fkey" FOREIGN KEY ("sponsorId") REFERENCES "public"."sponsors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sponsors_workers" ADD CONSTRAINT "sponsors_workers_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "public"."workers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sponsors_workers" ADD CONSTRAINT "sponsors_workers_estadoId_fkey" FOREIGN KEY ("estadoId") REFERENCES "public"."estados_sponsor_worker"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
