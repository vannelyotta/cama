import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const enseignants = await prisma.user.findMany({
    where: { role: "ENSEIGNANT", ecoleId: session.user.ecoleId! },
    include: {
      enseignantProfile: true,
      ueEnseignant: { select: { id: true, code: true, intitule: true } },
    },
    orderBy: { nom: "asc" },
  })

  return NextResponse.json(enseignants)
}

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const {
    nom, prenom, email, specialite,
    dernier_diplome, nui, cni, grade, sexe,
  } = await req.json()

  if (!nom || !prenom || !email || !specialite) {
    return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 })
  }

  // Vérifier si NUI est déjà utilisé
  if (nui) {
    const existingNui = await prisma.enseignant.findUnique({ where: { nui } })
    if (existingNui) {
      return NextResponse.json({ error: "Ce NUI est déjà utilisé" }, { status: 400 })
    }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: "Email déjà utilisé" }, { status: 400 })
  }

  const tempPassword = `Cama@${Math.floor(1000 + Math.random() * 9000)}`
  const hash = await bcrypt.hash(tempPassword, 10)

  const user = await prisma.user.create({
    data: {
      nom,
      prenom,
      email,
      mot_de_passe_hash: hash,
      role: "ENSEIGNANT",
      ecoleId: session.user.ecoleId,
      enseignantProfile: {
        create: {
          specialite,
          dernier_diplome,
          nui,
          cni,
          grade,
          sexe,
        },
      },
    },
    include: { enseignantProfile: true },
  })

  console.log(`[CAMA] Mot de passe enseignant ${email} : ${tempPassword}`)
  return NextResponse.json({ success: true, tempPassword, user })
}