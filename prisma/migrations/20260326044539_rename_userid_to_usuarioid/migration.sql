/*
  Warnings:

  - You are about to drop the column `userId` on the `job_requests` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `workers` table. All the data in the column will be lost.
  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[usuarioId]` on the table `workers` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `usuarioId` to the `job_requests` table without a default value. This is not possible if the table is not empty.
  - Added the required column `usuarioId` to the `workers` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."job_requests" DROP CONSTRAINT "job_requests_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."workers" DROP CONSTRAINT "workers_userId_fkey";

-- DropIndex
DROP INDEX "public"."workers_userId_key";

-- AlterTable
ALTER TABLE "public"."job_requests" DROP COLUMN "userId",
ADD COLUMN     "usuarioId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."workers" DROP COLUMN "userId",
ADD COLUMN     "usuarioId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "public"."users";

-- CreateTable
CREATE TABLE "public"."usuarios" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(45) NOT NULL,
    "apellido" VARCHAR(70) NOT NULL,
    "numeroDocumento" VARCHAR(15) NOT NULL,
    "tipoDocumento" TEXT NOT NULL,
    "email" VARCHAR(80) NOT NULL,
    "fechaNacimiento" DATE NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "telefono" INTEGER NOT NULL,
    "registrationDate" DATE NOT NULL,
    "isVerified" BOOLEAN NOT NULL,
    "calle" VARCHAR(60) NOT NULL,
    "numeroCalle" VARCHAR(10) NOT NULL,
    "codigoPostal" VARCHAR(10) NOT NULL,
    "numeroDepartamento" VARCHAR(10),
    "fotoPerfilUsuario" TEXT,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "public"."usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "workers_usuarioId_key" ON "public"."workers"("usuarioId");

-- AddForeignKey
ALTER TABLE "public"."workers" ADD CONSTRAINT "workers_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."job_requests" ADD CONSTRAINT "job_requests_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "public"."usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
