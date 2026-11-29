/*
  Warnings:

  - You are about to drop the column `presupuestoPropuesto` on the `postulaciones` table. All the data in the column will be lost.
  - Added the required column `presupuesto` to the `postulaciones` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."postulaciones" DROP COLUMN "presupuestoPropuesto",
ADD COLUMN     "presupuesto" DOUBLE PRECISION NOT NULL;
