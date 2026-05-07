import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const ecole = await prisma.ecole.findUnique({
    where: { id: session.user.ecoleId! },
    include: {
      filieres: {
        include: { cycle: true, niveaux: true },
      },
    },
  })

  return NextResponse.json(ecole)
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorise" }, { status: 403 })
  }

  const { nom, code } = await req.json()

  const ecole = await prisma.ecole.update({
    where: { id: session.user.ecoleId! },
    data: { nom, code },
  })

  return NextResponse.json(ecole)
}