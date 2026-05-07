import { NextResponse } from "next/server"
import { auth }         from "@/auth"
import { prisma }       from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const [ecoles, cycles, admins] = await Promise.all([
    prisma.ecole.count(),
    prisma.cycle.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
  ])

  return NextResponse.json({ ecoles, cycles, admins })
}

export const revalidate = 30 // Cache 30 secondes