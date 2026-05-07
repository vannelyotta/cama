import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const niveaux = await prisma.niveau.findMany({
    where: { filiere: { ecoleId: session.user.ecoleId! } },
    include: {
      filiere: { include: { cycle: true } },
      ues: true,
      promotions: true,
    },
    orderBy: { annee: "asc" },
  })

  return NextResponse.json(niveaux)
}

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const { libelle, annee, filiereId } = await req.json()

  if (!libelle || !annee || !filiereId) {
    return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 })
  }

  const niveau = await prisma.niveau.create({
    data: { libelle, annee: parseInt(annee), filiereId },
  })

  return NextResponse.json(niveau)
}