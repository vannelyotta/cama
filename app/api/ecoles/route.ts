import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const ecoles = await prisma.ecole.findMany({
    include: {
      cycles: true,
      users: {
        where: { role: "ADMIN" },
        select: { id: true, nom: true, prenom: true, email: true },
      },
    },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json(ecoles)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const { nom, code } = await req.json()

  if (!nom || !code) {
    return NextResponse.json({ error: "Nom et code requis" }, { status: 400 })
  }

  // Récupérer le JFN existant
  const jfn = await prisma.jFN.findFirst()
  if (!jfn) {
    return NextResponse.json({ error: "Institution JFN non trouvée" }, { status: 404 })
  }

  // Vérifier que le code n'existe pas déjà
  const existing = await prisma.ecole.findUnique({ where: { code } })
  if (existing) {
    return NextResponse.json({ error: "Ce code existe déjà" }, { status: 400 })
  }

  // Max 3 écoles
  const count = await prisma.ecole.count()
  if (count >= 3) {
    return NextResponse.json({ error: "Maximum 3 écoles autorisées" }, { status: 400 })
  }

  const ecole = await prisma.ecole.create({
    data: { nom, code, jfnId: jfn.id },
  })

  return NextResponse.json(ecole)
}