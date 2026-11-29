/*
  Warnings:

  - You are about to drop the `categories` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_serviceKey_fkey";

-- DropForeignKey
ALTER TABLE "public"."sponsor_categories" DROP CONSTRAINT "sponsor_categories_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "public"."worker_categories" DROP CONSTRAINT "worker_categories_categoryId_fkey";

-- DropTable
DROP TABLE "public"."categories";

-- CreateTable
CREATE TABLE "public"."servicios" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(45) NOT NULL,
    "icono" VARCHAR(255) NOT NULL,
    "color" VARCHAR(30) NOT NULL,

    CONSTRAINT "servicios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "servicios_name_key" ON "public"."servicios"("name");

-- AddForeignKey
ALTER TABLE "public"."worker_categories" ADD CONSTRAINT "worker_categories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."sponsor_categories" ADD CONSTRAINT "sponsor_categories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."job_requests" ADD CONSTRAINT "job_requests_serviceKey_fkey" FOREIGN KEY ("serviceKey") REFERENCES "public"."servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
