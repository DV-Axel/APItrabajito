/*
  Warnings:

  - Added the required column `localidad` to the `usuarios` table without a default value. This is not possible if the table is not empty.
  - Added the required column `partido` to the `usuarios` table without a default value. This is not possible if the table is not empty.
  - Added the required column `provincia` to the `usuarios` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."usuarios" ADD COLUMN     "localidad" VARCHAR(45) NOT NULL,
ADD COLUMN     "partido" VARCHAR(45) NOT NULL,
ADD COLUMN     "provincia" VARCHAR(45) NOT NULL;
