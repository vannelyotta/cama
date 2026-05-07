"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { 
    LayoutDashboard,
    Layers,KeyRound,
    GraduationCap,
    BookOpen, Building2,
    Users, UserCog,
    LogOut, School,
    Trophy
} from "lucide-react";

const navItems = [
    {href: "/dashboard/admin", label: "Dashboard", icon:  LayoutDashboard },
    {href: "/dashboard/admin/ecole", label: "Mon école", icon:  Building2 },
    {href: "/dashboard/admin/filieres", label: "Filières", icon:  Layers },
    {href: "/dashboard/admin/niveaux", label: "niveaux", icon:  GraduationCap },
    {href: "/dashboard/admin/ues", label: "Unités d'enseignement", icon:  BookOpen },
    {href: "/dashboard/admin/promotions", label: "Promotions", icon:  Trophy },
    {href: "/dashboard/admin/etudiants", label: "Etudiants", icon:  Users },
    {href: "/dashboard/admin/enseignants", label: "Enseignants", icon:  UserCog },
    {href: "/dashboard/admin/change-password", label: "Changer mot de passe", icon:  KeyRound },
];

export function SidebarAdmin() {
    const pathname =usePathname();
    const { data: session } = useSession();

    return (
        <aside 
          style={{
            width: 280,
            background: "#042f2e",
            borderRight: "1px solid rgba(45,212,191,0.15)",
            display: "flex",
            flexDirection: "column",
            minHeight: "100vh",
          }}
        >
            <div style={{ padding: "1.5rem", borderBottom: "1px solid rgba(45,212,191,0.15)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div 
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: "#2dd4bf",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                        <School size={20} color="#042f2e" />

                    </div>
                    <div>
                      <span style={{ fontSize: "1.2rem", fontWeight: 700, color: "#2dd4bf" }}>CAMA</span>
                      <p style={{ fontSize: "0.7rem", color: "#5eead4", marginTop: 2 }}>Admin</p>
                    </div>
                </div>
            </div>

            <nav style={{ flex: 1, padding: "1rem 0.75rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                          key={item.href}
                          href={item.href}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.75rem",
                            padding: "0.7rem 1rem",
                            borderRadius: 10,
                            fontSize: "0.875rem",
                            fontWeight: isActive ? 600 : 400,
                            background: isActive ? "#115e59" : "transparent",
                            color: isActive ? "#2dd4bf" : "#5eead4",
                            textDecoration: "none",
                            transition: "all 0.15s",
                          }}
                        >
                          <item.icon size={18} />
                          {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div style={{ padding: "1rem", borderTop: "1px solid rgba(45,212,191,0.15)" }}>
                <div style={{ marginBottom: "0.75rem", padding: "0.5rem" }}>
                    <p style={{ fontSize: "0.8rem", color: "white", fontWeight: 600 }}>
                        {session?.user?.prenom} {session?.user?.nom}
                    </p>
                    <p style={{ fontSize: "0.7rem", color: "#5eead4" }}>{session?.user?.email}</p>
                </div>
                <button
                    onClick={() => signOut({callbackUrl: "/login"})}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        padding: "0.7rem 1rem",
                        borderRadius: 10,
                        fontSize: "0.875rem",
                        background: "transparent",
                        border: "none",
                        color: "#f97316",
                        cursor: "pointer",
                        width: "100%",
                    }}
                >
                    <LogOut size={18} />
                    Déconnexion

                </button>
            </div>

        </aside>
    );
}