import { auth } from "@/auth"
import { NextResponse } from "next/server"

const ROLE_REDIRECTS: Record<string, string> = {
  SUPER_ADMIN: "/dashboard/super-admin",
  ADMIN:       "/dashboard/admin",
  ENSEIGNANT:  "/dashboard/enseignant",
  ETUDIANT:    "/dashboard/etudiant",
  JURY:        "/dashboard/jury",
}

export default auth((req) => {
  const { nextUrl } = req
  const session     = req.auth
  const isLoggedIn  = !!session?.user
  const path        = nextUrl.pathname

  const publicRoutes = ["/login", "/2fa", "/api/auth", "/force-password"]
  const isPublic     = publicRoutes.some((r) => path.startsWith(r))

  if (!isLoggedIn && !isPublic) {
    return NextResponse.redirect(new URL("/login", nextUrl))
  }

  // Si force_password_change, rediriger vers la page de changement forcé
  if (
    isLoggedIn &&
    session.user.force_password_change &&
    !path.startsWith("/force-password") &&
    !path.startsWith("/api") &&
    !path.startsWith("/2fa")
  ) {
    return NextResponse.redirect(new URL("/force-password", nextUrl))
  }

  if (isLoggedIn && path === "/") {
    const role     = session.user.role
    const redirect = ROLE_REDIRECTS[role] ?? "/login"
    return NextResponse.redirect(new URL(redirect, nextUrl))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}