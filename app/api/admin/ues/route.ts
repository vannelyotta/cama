import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const ues = await prisma.uE.findMany({
    where: {
      niveau: { filiere: { ecoleId: session.user.ecoleId! } },
    },
    include: {
      niveau: { include: { filiere: { include: { cycle: true } } } },
      enseignant: {
        select: { id: true, nom: true, prenom: true, email: true },
      },
    },
    orderBy: { intitule: "asc" },
  })

  return NextResponse.json(ues)
}

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const {
    code, intitule, credits_ECTS,
    coefficient, volume_horaire,
    semestre, niveauId, enseignantId,
  } = await req.json()

  if (!code || !intitule || !niveauId) {
    return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 })
  }

  const ue = await prisma.uE.create({
    data: {
      code,
      intitule,
      credits_ECTS:   parseInt(credits_ECTS),
      coefficient:    parseFloat(coefficient),
      volume_horaire: parseInt(volume_horaire),
      semestre:       parseInt(semestre),
      niveauId,
      enseignantId:   enseignantId || null,
    },
  })

  return NextResponse.json(ue)
}