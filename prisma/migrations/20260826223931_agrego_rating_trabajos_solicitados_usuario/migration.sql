-- AlterTable
ALTER TABLE "public"."usuarios" ADD COLUMN     "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "trabajosSolicitados" INTEGER NOT NULL DEFAULT 0;
