/*
  Warnings:

  - You are about to drop the column `isVerified` on the `usuarios` table. All the data in the column will be lost.
  - You are about to drop the column `registrationDate` on the `usuarios` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."usuarios" DROP COLUMN "isVerified",
DROP COLUMN "registrationDate",
ADD COLUMN     "cuentaVerificada" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "fechaRegistro" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP;
