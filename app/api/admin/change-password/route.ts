import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request){
    const session = await auth()
    if(!session?.user) {
        return NextResponse.json({error: "Non autorise"}, {status: 401})
    }
    const { oldPassword, newPassword } = await req.json()

    const user = await prisma.user.findUnique({
        where: {email: session.user.email!},
    })
    if(!user || !user.mot_de_passe_hash){
        return NextResponse.json({error: "Utilisateur introuvable"}, {status: 400})
    }
    const hashed = await bcrypt.hash(newPassword, 10)
    await prisma.user.update({
        where: {id: user.id},
        data: { mot_de_passe_hash: hashed}
    })
    return NextResponse.json({success: true})
}