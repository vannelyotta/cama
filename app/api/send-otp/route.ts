import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendOTPEmail } from "@/lib/mail";

export async function POST() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 2 * 60 * 1000);

  await prisma.verificationToken.deleteMany({
    where: { identifier: session.user.email },
  });

  await prisma.verificationToken.create({
    data: {
      identifier: session.user.email,
      token: otp,
      expires,
    },
  });

  // Envoie de l'email
  await sendOTPEmail(session.user.email, otp);

  // Affiche le code dans le terminal (pas d'email pour l'instant)
  console.log(`\n🔐 CODE OTP pour ${session.user.email} : ${otp}\n`);

  return NextResponse.json({
    success: true,
    expiresAt: expires.toISOString(),
  });
}