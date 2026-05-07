import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"

// ⚠️ Attention : params est une Promise dans Next.js 16
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  try {
    // ✅ Attendre que params soit résolu
    const { id } = await params

    const body = await req.json()
    console.log("📥 Corps reçu:", body)
    console.log("🆔 ID reçu:", id)

    const { nom, prenom, email, ecoleId, statut } = body

    const data: {
      nom?: string
      prenom?: string
      email?: string
      ecoleId?: string
      statut?: boolean
    } = {}
    if (nom !== undefined) data.nom = nom
    if (prenom !== undefined) data.prenom = prenom
    if (email !== undefined) data.email = email
    if (statut !== undefined) data.statut = statut
    if (ecoleId !== undefined) data.ecoleId = ecoleId

    console.log("📝 Données à mettre à jour:", data)

    const admin = await prisma.user.update({
      where: { id },
      data,
      include: { ecole: { select: { id: true, nom: true, code: true } } },
    })

    console.log("✅ Admin mis à jour:", admin.id)
    return NextResponse.json(admin)

  } catch (error) {
    console.error("❌ Erreur détaillée:", error)

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json(
        {
          error: "Erreur base de données",
          code: error.code,
          meta: error.meta,
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: "Erreur lors de la modification" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  try {
    const { id } = await params
    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("❌ Erreur DELETE:", error)

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json(
        { error: "Erreur base de données", code: error.code },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: "Erreur lors de la suppression" },
      { status: 500 }
    )
  }
}