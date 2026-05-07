/*
  Warnings:

  - A unique constraint covering the columns `[nui]` on the table `Enseignant` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "Grade" AS ENUM ('DOCTEUR', 'PLET', 'PLEG', 'PROFESSEUR', 'MAITRE_DE_CONFERENCES', 'INGENIEUR', 'AUTRE');

-- CreateEnum
CREATE TYPE "Sexe" AS ENUM ('MASCULIN', 'FEMININ');

-- AlterTable
ALTER TABLE "Enseignant" ADD COLUMN     "cni" TEXT,
ADD COLUMN     "dernier_diplome" TEXT,
ADD COLUMN     "grade" "Grade" NOT NULL DEFAULT 'DOCTEUR',
ADD COLUMN     "nui" TEXT,
ADD COLUMN     "sexe" "Sexe" NOT NULL DEFAULT 'MASCULIN';

-- CreateIndex
CREATE UNIQUE INDEX "Enseignant_nui_key" ON "Enseignant"("nui");
