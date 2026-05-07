import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorise" }, { status: 401 })
  }

  const { newPassword } = await req.json()

  if (!newPassword || newPassword.length < 6) {
    return NextResponse.json(
      { error: "Mot de passe trop court (minimum 6 caractères)" },
      { status: 400 }
    )
  }

  const hashed = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      mot_de_passe_hash:     hashed,
      force_password_change: false,
    },
  })

  return NextResponse.json({ success: true })
}