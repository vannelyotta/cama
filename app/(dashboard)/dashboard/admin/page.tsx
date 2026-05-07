"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import {
    Layers, GraduationCap, BookOpen, Users, UserCog,
    Trophy,TrendingUp, Plus,
} from "lucide-react"
import Link from "next/link"

interface Stats {
    filieres: number
    niveaux: number 
    ues: number
    etudiants: number 
    enseignants: number 
    promotions: number
}

export default function AdminDashboard() {
    const { data: session } = useSession()
    const [stats, setStats ] = useState<Stats>({ filieres:0, niveaux: 0, ues: 0, etudiants: 0, enseignants: 0, promotions: 0})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch("/api/admin/stats")
        .then((r) => r.json())
        .then((d) => { setStats(d); setLoading(false)})
        .catch(() => setLoading(false))
    }, [])

    const cards = [
        {label:"Filières",       value: stats.filieres,     icon: Layers,           color: "#3b82f6", href: "/dashboard/admin/filieres" },
        {label:"Niveaux",        value: stats.niveaux,      icon: GraduationCap,    color: "#6366f1", href: "/dashboard/admin/niveaux" },
        {label:"UE",             value: stats.ues,          icon: BookOpen,         color: "#8b5cf6", href: "/dashboard/admin/ues" },
        {label:"Promotions",     value: stats.promotions,   icon: Trophy,           color: "#0ea5e9", href: "/dashboard/admin/promotions" },
        {label:"Étudiants",      value: stats.etudiants,    icon: Users,            color: "#10b981", href: "/dashboard/admin/etudiants" },
        {label:"Enseignants",    value: stats.enseignants,  icon: UserCog,          color: "#f59e0b", href: "/dashboard/admin/enseignants" },
    ]
    if (loading) {
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
            <div style={{ width: 32, height: 32, border: "3px solid #3b82f6", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    }
    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: "2rem"}}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}>
                    <TrendingUp size={20} color="#3b82f6" />
                    <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white" }}>
                        Tableau de bord
                    </h1>
                </div>
                <p>
                    Bienvenue, {session?.user?.prenom} {session?.user?.nom}
                </p>
            </div>
            {/* Cards */}
            <div  style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
                {cards.map((card) => (
                    <Link key={card.label} href={card.href} style={{ textDecoration: "none" }}>
                        <div
                           style={{
                                background: "#1e293b",
                                border: "1px solid rgba(59,130,246,0.12)",
                                borderRadius: 12,
                                padding: "1.25rem",
                                transition: "all 0.2s",
                                cursor: "pointer",
                            }}
                            onMouseEnter={(e) => {
                                const el = e.currentTarget as HTMLDivElement
                                el.style.borderColor = `${card.color}50`
                                el.style.transform = "translateY(-2px)"
                            }}
                            onMouseLeave={(e) => {
                                const el = e.currentTarget as HTMLDivElement
                                el.style.borderColor = "rgba(59,130,246,0.12)"
                                el.style.transform = "translateY(0)"

                            }}
                        >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                <div>
                                    <p style={{ color: "#64748b", fontSize: "0.75rem", marginBottom: "0.5rem", fontWeight: 500 }}>
                                        {card.label}
                                    </p>
                                    <p style={{ fontSize: "2rem", fontWeight: 700, color: "white", lineHeight: 1 }}>
                                        {card.value}
                                    </p>
                                </div>
                                <div>
                                    <card.icon size={20} color={card.color} />
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Actions Rapides */}
            <div style={{ background: "#1e293b", border: "1px solid rgba(59,130,246,0.12)", borderRadius: 12, padding: "1.5rem" }}>
                <h2 style={{ color: "white", fontSize: "0.95rem", fontWeight: 600, marginBottom: "1rem" }}>
                Actions rapides
                </h2>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                {[
                    { label: "Nouvelle filière",   href: "/dashboard/admin/filieres",   color: "#3b82f6" },
                    { label: "Nouveau niveau",     href: "/dashboard/admin/niveaux",    color: "#6366f1" },
                    { label: "Nouvelle UE",        href: "/dashboard/admin/ues",        color: "#8b5cf6" },
                    { label: "Nouvel étudiant",    href: "/dashboard/admin/etudiants",  color: "#10b981" },
                    { label: "Nouvel enseignant",  href: "/dashboard/admin/enseignants",color: "#f59e0b" },
                ].map((a) => (
                    <Link
                    key={a.label}
                    href={a.href}
                    style={{
                        display: "flex", alignItems: "center", gap: "0.4rem",
                        padding: "0.5rem 1rem", borderRadius: 8,
                        background: `${a.color}15`,
                        border: `1px solid ${a.color}30`,
                        color: a.color, fontSize: "0.8rem",
                        fontWeight: 500, textDecoration: "none",
                    }}
                    >
                    <Plus size={13} />
                    {a.label}
                    </Link>
                ))}
        </div>
      </div>
    </div>
  )
}