import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Non autorise" }, { status: 401 })
  }

  const { code } = await req.json()

  const record = await prisma.verificationToken.findFirst({
    where: { identifier: session.user.email },
  })

  if (!record) {
    return NextResponse.json({ error: "Code introuvable" }, { status: 400 })
  }

  if (record.expires < new Date()) {
    await prisma.verificationToken.deleteMany({
      where: { identifier: session.user.email },
    })
    return NextResponse.json({ error: "Code expire" }, { status: 400 })
  }

  if (record.token !== code) {
    return NextResponse.json({ error: "Code incorrect" }, { status: 400 })
  }

  await prisma.verificationToken.deleteMany({
    where: { identifier: session.user.email },
  })

  return NextResponse.json({
    success: true,
    role: session.user.role,
  })
}