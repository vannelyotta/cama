import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  try {
    // Dans Next.js 16, params est disponible directement (pas une Promise)
    const id = params.id
    
    const body = await request.json()
    const { nom, prenom, email, specialite, dernier_diplome, nui, cni, grade, sexe, statut } = body

    console.log("ID à modifier:", id)
    console.log("Données reçues:", body)

    // Vérifier que l'enseignant existe
    const enseignant = await prisma.enseignant.findUnique({
      where: { id },
      include: { user: true }
    })

    if (!enseignant) {
      return NextResponse.json({ error: "Enseignant non trouvé" }, { status: 404 })
    }

    if (enseignant.user.ecoleId !== session.user.ecoleId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    // Mettre à jour l'utilisateur
    await prisma.user.update({
      where: { id: enseignant.userId },
      data: { nom, prenom, email, statut }
    })

    // Mettre à jour le profil enseignant
    await prisma.enseignant.update({
      where: { id },
      data: { 
        specialite, 
        dernier_diplome, 
        nui, 
        cni, 
        grade, 
        sexe 
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erreur PATCH enseignant:", error)
    return NextResponse.json({ error: "Erreur lors de la modification" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  try {
    const id = params.id

    console.log("ID à supprimer:", id)

    const enseignant = await prisma.enseignant.findUnique({
      where: { id },
      include: { user: true }
    })

    if (!enseignant) {
      return NextResponse.json({ error: "Enseignant non trouvé" }, { status: 404 })
    }

    if (enseignant.user.ecoleId !== session.user.ecoleId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    await prisma.user.delete({ where: { id: enseignant.userId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erreur DELETE enseignant:", error)
    return NextResponse.json({ error: "Erreur lors de la suppression" }, { status: 500 })
  }
}