import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  // Tous les cycles sont visibles — pas de filtre par école
  const cycles = await prisma.cycle.findMany({
    orderBy: { nom: "asc" },
  })

  return NextResponse.json(cycles)
}