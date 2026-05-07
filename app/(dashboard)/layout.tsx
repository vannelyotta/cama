"use client"

import { useSession } from "next-auth/react"
import { useRouter }  from "next/navigation"
import { useEffect }  from "react"
import { GraduationCap, Building2, Layers, Shield, LogOut, LayoutDashboard } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"

const NAV: Record<string, { href: string; label: string; icon: React.ElementType }[]> = {
  SUPER_ADMIN: [
    { href: "/dashboard/super-admin",        label: "Tableau de bord", icon: LayoutDashboard },
    { href: "/dashboard/super-admin/ecoles", label: "Écoles",          icon: Building2       },
    { href: "/dashboard/super-admin/cycles", label: "Cycles",          icon: Layers          },
    { href: "/dashboard/super-admin/admins", label: "Admins",          icon: Shield          },
  ],
  ADMIN: [
    { href: "/dashboard/admin",              label: "Tableau de bord", icon: LayoutDashboard },
  ],
  ENSEIGNANT: [
    { href: "/dashboard/enseignant",         label: "Tableau de bord", icon: LayoutDashboard },
  ],
  ETUDIANT: [
    { href: "/dashboard/etudiant",           label: "Tableau de bord", icon: LayoutDashboard },
  ],
  JURY: [
    { href: "/dashboard/jury",               label: "Tableau de bord", icon: LayoutDashboard },
  ],
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const router   = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login")
  }, [status, router])

  if (status === "loading") {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#00171f" }}>
        <div style={{ width: 32, height: 32, border: "3px solid #00a8e8", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!session) return null

  const role    = session.user.role
  const navItems = NAV[role] ?? []

  return (
    <div style={{ display: "flex", height: "100vh", background: "#00171f" }}>

      {/* Sidebar */}
      <aside style={{ width: 240, background: "#003459", borderRight: "1px solid rgba(0,126,167,0.3)", display: "flex", flexDirection: "column" }}>

        {/* Logo */}
        <div style={{ padding: "1.5rem", borderBottom: "1px solid rgba(0,126,167,0.3)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: "#00a8e8", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <GraduationCap size={18} color="white" />
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>CAMA</span>
          </div>
          <p style={{ fontSize: "0.75rem", color: "#a0b4bf", marginTop: "0.5rem" }}>
            {role.replace("_", " ")}
          </p>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "1rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.625rem 1rem",
                  borderRadius: 8,
                  fontSize: "0.875rem",
                  fontWeight: active ? 600 : 400,
                  background: active ? "#00a8e8" : "transparent",
                  color: active ? "white" : "#a0b4bf",
                  textDecoration: "none",
                  transition: "all 0.15s",
                }}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User + logout */}
        <div style={{ padding: "1rem", borderTop: "1px solid rgba(0,126,167,0.3)" }}>
          <div style={{ marginBottom: "0.75rem", padding: "0.5rem 1rem" }}>
            <p style={{ fontSize: "0.8rem", color: "white", fontWeight: 600 }}>
              {session.user.prenom} {session.user.nom}
            </p>
            <p style={{ fontSize: "0.7rem", color: "#a0b4bf" }}>{session.user.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.625rem 1rem",
              borderRadius: 8,
              fontSize: "0.875rem",
              background: "transparent",
              border: "none",
              color: "#a0b4bf",
              cursor: "pointer",
              width: "100%",
            }}
          >
            <LogOut size={17} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Contenu */}
      <main style={{ flex: 1, overflowY: "auto", padding: "2rem" }}>
        {children}
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}