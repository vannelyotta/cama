import { NextResponse } from "next/server"; 
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
    req: Request,
    { params }: { params: {id: string }}
) {
    const session = await auth()
    if(!session || session.user.role !== "SUPER_ADMIN"){
        return NextResponse.json({ error: "Non autorisé"}, {status: 403})
    }

    await prisma.cycle.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
}