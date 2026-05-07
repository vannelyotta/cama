"use client"

import { useSession } from "next-auth/react"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { 
    LayoutDashboard, Building2, Layers, GraduationCap,
    BookOpen, Users, UserCog, Trophy, KeyRound, LogOut, School,
} from "lucide-react"

const NAV = [
    { href: "/dashboard/admin",                 label: "Tableau de bord",   icon: LayoutDashboard },
    { href: "/dashboard/admin/ecole",           label: "Mon école",         icon: Building2       },
    { href: "/dashboard/admin/filieres",        label: "Filières",         icon: Layers          },
    { href: "/dashboard/admin/niveaux",         label: "Niveaux",           icon: GraduationCap   },
    { href: "/dashboard/admin/ues",             label: "Unités d'ens.",     icon: BookOpen        },
    { href: "/dashboard/admin/promotions",      label: "Promotions",        icon: Trophy          },
    { href: "/dashboard/admin/etudiants",       label: "Etudiants",         icon: Users           },
    { href: "/dashboard/admin/enseignants",     label: "Enseignants",       icon: UserCog         },
    
]

export default function AdminLayout({ children }: { children: React.ReactNode}) {
    const { data: session, status } = useSession()
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        if (status === "unauthenticated") router.push("/login")
        if (status === "authenticated" && session?.user?.role !== "ADMIN") {
            router.push("/login")
        }
    },[status, session, router])
    if (status === "loading") {
        return (
            <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#384e80" }}>
                <div style={{ width: 36, height: 36, border: "3px solid #3b82f6", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }}/>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
        )
    }
    if (!session || session.user.role !== "ADMIN") return null

    return (
        <div style={{ display: "flex", height: "100vh", background: "#384e80" }}>

            {/* Logo */}
            <aside style={{ width: 248, background: "#1e293b", borderRight: "1px solid rgba(59,130,246,0.15)", display: "flex", flexDirection: "column", flexShrink: 0 }}>
                {/* Logo */}
                <div style={{ padding: "1.5rem", borderBottom: "1px solid rgba(59,130,246,0.15)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <School size={20} color="white" />
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.2rem", overflowY: "auto" }}>
                    {NAV.map((item) => {
                        const active = pathname === item.href
                        return (
                            <Link 
                                key={item.href}
                                href={item.href}
                                style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.625rem",
                                padding: "0.6rem 0.875rem",
                                borderRadius: 8,
                                fontSize: "0.8rem",
                                fontWeight: active ? 600 : 400,
                                background: active ? "rgba(59,130,246,0.15)" : "transparent",
                                color: active ? "#3b82f6" : "#94a3b8",
                                textDecoration: "none",
                                borderLeft: active ? "2px solid #3b82f6" : "2px solid transparent",
                                transition: "all 0.15s",
                                }}

                            >
                                <item.icon size={16} />
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>

                
            </aside>

            {/* Main */}
            <main style={{ flex: 1, overflowY: "auto", padding: "2rem", background: "#0f172a" }}>
                {children}
            </main>

            <style>{`@keyframes spin { to { transform: rotate(360deg);}}`}</style>
        </div>
    )
}