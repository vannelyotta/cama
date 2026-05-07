import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const filieres = await prisma.filiere.findMany({
    where: { ecoleId: session.user.ecoleId! },
    include: { cycle: true, niveaux: { include: { ues: true } } },
    orderBy: { nom: "asc" },
  })

  return NextResponse.json(filieres)
}

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const { nom, code, cycleId } = await req.json()

  if (!nom || !code || !cycleId) {
    return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 })
  }

  const filiere = await prisma.filiere.create({
    data: {
      nom,
      code,
      cycleId,
      ecoleId: session.user.ecoleId!,  // ← automatiquement lié à l'école de l'admin
    },
  })

  return NextResponse.json(filiere)
}