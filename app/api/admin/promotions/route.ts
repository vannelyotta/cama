import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const promotions = await prisma.promotion.findMany({
    where: {
      niveau: { filiere: { ecoleId: session.user.ecoleId! } },
    },
    include: {
      niveau: { include: { filiere: { include: { cycle: true } } } },
      etudiants: true,
    },
    orderBy: { annee_academique: "desc" },
  })

  return NextResponse.json(promotions)
}

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const { annee_academique, niveauId } = await req.json()

  if (!annee_academique || !niveauId) {
    return NextResponse.json({ error: "Champs requis" }, { status: 400 })
  }

  const promotion = await prisma.promotion.create({
    data: { annee_academique, niveauId },
  })

  return NextResponse.json(promotion)
}