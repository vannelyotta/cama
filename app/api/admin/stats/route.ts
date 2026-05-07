import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const ecoleId = session.user.ecoleId
  if (!ecoleId) {
    return NextResponse.json({ error: "Ecole non assignee" }, { status: 400 })
  }

  const [filieres, niveaux, ues, etudiants, enseignants, promotions] =
    await Promise.all([
      prisma.filiere.count({ where: { ecoleId } }),
      prisma.niveau.count({ where: { filiere: { is: { ecoleId } } } }),
      prisma.uE.count({ where: { niveau: { is: { filiere: { is: { ecoleId } } } } } }),
      prisma.etudiant.count({ where: { promotion: { is: { niveau: { is: { filiere: { is: { ecoleId } } } } } } } }),
      prisma.user.count({ where: { role: "ENSEIGNANT", ecoleId } }),
      prisma.promotion.count({ where: { niveau: { is: { filiere: { is: { ecoleId } } } } } }),
    ])

  return NextResponse.json({ filieres, niveaux, ues, etudiants, enseignants, promotions })
}