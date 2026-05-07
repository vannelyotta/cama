import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  // Récupérer tous les cycles (sans filtre ecoleId)
  const cycles = await prisma.cycle.findMany({
    orderBy: { nom: "asc" }
  })

  return NextResponse.json(cycles)
}