import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { cycleId } = await req.json()

  if (!cycleId) {
    return NextResponse.json({ error: "Cycle ID requis" }, { status: 400 })
  }

  const cycle = await prisma.cycle.update({
    where: { id: cycleId },
    data: { ecoleId: session.user.ecoleId }
  })

  return NextResponse.json(cycle)
}