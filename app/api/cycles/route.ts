import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const session = await auth()
    if (!session || session.user.role !== "SUPER_ADMIN"){
        return NextResponse.json({ error: "Non autorisé"}, {status: 403})
    }

    const cycles = await prisma.cycle.findMany({
        include: {
            ecole: { select: { id: true, nom: true, code: true }},
            filieres: true,
        },
        orderBy: { createdAt: "asc"},
    })

    return NextResponse.json(cycles)
}

export async function POST(req: Request){
    const session = await auth()
    if(!session || session.user.role !== "SUPER_ADMIN"){
        return NextResponse.json({ error: "Non autorise"}, {status: 403})
    }
    const { nom, duree, ecoleId } = await req.json()

    if (!nom || !duree || !ecoleId ) {
        return NextResponse.json({ error: "Tous les champs sont requis"}, {status: 400})
    }

    const cycle =await prisma.cycle.create({
        data: { nom, duree: parseInt(duree), ecoleId },
        include: { ecole: true },
    })

    return NextResponse.json(cycle)
}