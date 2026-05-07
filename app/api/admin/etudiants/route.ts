import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const ecoleId = session.user.ecoleId
  if (!ecoleId) {
    return NextResponse.json({ error: "École non assignée" }, { status: 400 })
  }

  try {
    const etudiants = await prisma.etudiant.findMany({
      where: {
        promotion: {
          niveau: {
            filiere: {
              ecoleId: ecoleId
            }
          }
        }
      },
      include: {
        user: {
          select: {
            id: true, nom: true, prenom: true,
            email: true, statut: true,
          },
        },
        promotion: {
          include: {
            niveau: {
              include: {
                filiere: {
                  include: {
                    cycle: true
                  }
                }
              }
            },
          },
        },
      },
      orderBy: { matricule: "asc" },
    })

    return NextResponse.json(etudiants)
  } catch (error) {
    console.error("Erreur GET /api/admin/etudiants:", error)
    return NextResponse.json(
      { error: "Erreur lors du chargement des étudiants" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const ecoleId = session.user.ecoleId
  if (!ecoleId) {
    return NextResponse.json({ error: "École non assignée" }, { status: 400 })
  }

  try {
    const { nom, prenom, email, matricule, promotionId } = await req.json()

    if (!nom || !prenom || !email || !matricule || !promotionId) {
      return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: "Email déjà utilisé" }, { status: 400 })
    }

    const existingMatricule = await prisma.etudiant.findUnique({ where: { matricule } })
    if (existingMatricule) {
      return NextResponse.json({ error: "Matricule déjà utilisé" }, { status: 400 })
    }

    const tempPassword = `Cama@${Math.floor(1000 + Math.random() * 9000)}`
    const hash = await bcrypt.hash(tempPassword, 10)

    await prisma.user.create({
      data: {
        nom,
        prenom,
        email,
        mot_de_passe_hash: hash,
        role: "ETUDIANT",
        ecoleId: ecoleId,
        etudiantProfile: {
          create: { matricule, promotionId },
        },
      },
    })

    console.log(`[CAMA] Mot de passe étudiant ${email} : ${tempPassword}`)
    return NextResponse.json({ success: true, tempPassword })
  } catch (error) {
    console.error("Erreur POST /api/admin/etudiants:", error)
    return NextResponse.json(
      { error: "Erreur lors de la création de l'étudiant" },
      { status: 500 }
    )
  }
}