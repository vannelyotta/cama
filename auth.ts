import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import { sendOTPEmail } from "./lib/mail"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.ecoleId = user.ecoleId
        token.nom = user.nom
        token.prenom = user.prenom
        token.email = user.email
        token.force_password_change = user.force_password_change
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.ecoleId = token.ecoleId as string
        session.user.nom = token.nom as string
        session.user.prenom = token.prenom as string
        session.user.force_password_change = token.force_password_change as boolean
      }
      return session
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null

      const user = await prisma.user.findUnique({
        where: { email: credentials.email as string },
      })

      if (!user || !user.mot_de_passe_hash) return null
      if (!user.statut) return null

      const ok = await bcrypt.compare(
        credentials.password as string,
        user.mot_de_passe_hash
      )
      if (!ok) return null

      

      return {
        id: user.id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        ecoleId: user.ecoleId,
        force_password_change: user.force_password_change,
      }
    },
    }),
  ],
})