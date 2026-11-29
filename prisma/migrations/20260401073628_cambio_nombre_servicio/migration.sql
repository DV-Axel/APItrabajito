/*
  Warnings:

  - You are about to drop the column `name` on the `servicios` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nombre]` on the table `servicios` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `nombre` to the `servicios` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."servicios_name_key";

-- AlterTable
ALTER TABLE "public"."servicios" DROP COLUMN "name",
ADD COLUMN     "nombre" VARCHAR(45) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "servicios_nombre_key" ON "public"."servicios"("nombre");
