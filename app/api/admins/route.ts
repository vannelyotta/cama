import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
    const session = await auth()
    if(!session || session.user.role !== "SUPER_ADMIN"){
        return NextResponse.json({ error: "Non autorise" }, { status: 403 })
    }

    const admins = await prisma.user.findMany({
        where: { role: "ADMIN" },
        include: { ecole: { select: { id: true, nom: true, code: true }}},
        orderBy: { createdAt: "asc"}
    })

    return NextResponse.json(admins)
}

export async function POST(req: Request) {
    const session = await auth()
    if (!session || session.user.role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "Non autorise"}, {status: 403})
    }

    const { nom, prenom, email, ecoleId } = await req.json()

    if (!nom || !prenom || !email || !ecoleId) {
        return NextResponse.json({ error: "Tous les champs sont requis"}, {status: 400})
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing){
        return NextResponse.json({ error: "Email déjà utilisé"}, {status: 400})
    }

    //Mot de passe temporaire
    const tempPassword = `Cama@${Math.floor(1000 + Math.random() * 9000)}`
    const hash = await bcrypt.hash(tempPassword, 10)

    const admin = await prisma.user.create({
        data: {
            nom,
            prenom,
            email,
            mot_de_passe_hash: hash,
            role: "ADMIN",
            ecoleId,
            statut:true,
            force_password_change: true,
        },
        include: { ecole: { select: { nom: true }}},
    })

    //Mot de passe admin qui lui sera envoye par mail
    console.log(`Mot de passe temporaire pour ${email} : ${tempPassword}`)

    return NextResponse.json({...admin, tempPassword })

    
}