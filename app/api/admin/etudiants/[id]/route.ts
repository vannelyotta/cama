import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  try {
    const { id } = await params // ✅ Déballer la Promise

    const { nom, prenom, email, matricule, promotionId, statut } = await req.json()

    // Vérifier que l'étudiant appartient à l'école de l'admin
    const etudiant = await prisma.etudiant.findUnique({
      where: { id },
      include: {
        promotion: {
          include: {
            niveau: {
              include: {
                filiere: true
              }
            }
          }
        }
      }
    })

    if (!etudiant) {
      return NextResponse.json({ error: "Étudiant non trouvé" }, { status: 404 })
    }

    if (etudiant.promotion.niveau.filiere.ecoleId !== session.user.ecoleId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    // Mettre à jour l'utilisateur
    await prisma.user.update({
      where: { id: etudiant.userId },
      data: { nom, prenom, email, statut }
    })

    // Mettre à jour l'étudiant
    await prisma.etudiant.update({
      where: { id },
      data: { matricule, promotionId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erreur PATCH étudiant:", error)
    return NextResponse.json({ error: "Erreur lors de la modification" }, { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  try {
    const { id } = await params

    const etudiant = await prisma.etudiant.findUnique({
      where: { id },
      include: {
        promotion: {
          include: {
            niveau: {
              include: {
                filiere: true
              }
            }
          }
        }
      }
    })

    if (!etudiant) {
      return NextResponse.json({ error: "Étudiant non trouvé" }, { status: 404 })
    }

    if (etudiant.promotion.niveau.filiere.ecoleId !== session.user.ecoleId) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
    }

    await prisma.user.delete({ where: { id: etudiant.userId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erreur DELETE étudiant:", error)
    return NextResponse.json({ error: "Erreur lors de la suppression" }, { status: 500 })
  }
}