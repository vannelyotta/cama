"use client"

import { useEffect, useState } from "react"
import { Building2, Layers, Shield, Plus, TrendingUp } from "lucide-react"
import Link from "next/link"

interface Stats {
  ecoles: number
  cycles: number
  admins: number
}

export default function SuperAdminDashboard() {
  const [stats, setStats]     = useState<Stats>({ ecoles: 0, cycles: 0, admins: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/super-admin/stats")
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const cards = [
    { label: "Écoles",  value: stats.ecoles, max: 3,  icon: Building2, color: "#00a8e8", href: "/dashboard/super-admin/ecoles" },
    { label: "Cycles",  value: stats.cycles, max: null, icon: Layers,   color: "#007ea7", href: "/dashboard/super-admin/cycles" },
    { label: "Admins",  value: stats.admins, max: 3, icon: Shield,   color: "#f59e0b", href: "/dashboard/super-admin/admins" },
  ]

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
        <div style={{ width: 36, height: 36, border: "3px solid #00a8e8", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
          <TrendingUp size={20} color="#00a8e8" />
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white" }}>
            Tableau de bord
          </h1>
        </div>
        <p style={{ color: "#a0b4bf", fontSize: "0.875rem" }}>
          Vue d`ensemble de la plateforme CAMA — Institut JFN HUI
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.25rem", marginBottom: "2rem" }}>
        {cards.map((card) => (
          <Link key={card.label} href={card.href} style={{ textDecoration: "none" }}>
            <div
              style={{
                background: "rgba(0,52,89,0.5)",
                border: `1px solid rgba(0,126,167,0.3)`,
                borderRadius: 14,
                padding: "1.5rem",
                cursor: "pointer",
                transition: "all 0.2s",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.border = `1px solid ${card.color}60`
                ;(e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.border = "1px solid rgba(0,126,167,0.3)"
                ;(e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"
              }}
            >
              {/* Fond décoratif */}
              <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: `${card.color}10` }} />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative" }}>
                <div>
                  <p style={{ color: "#a0b4bf", fontSize: "0.8rem", marginBottom: "0.5rem", fontWeight: 500 }}>
                    {card.label}
                  </p>
                  <p style={{ fontSize: "2.5rem", fontWeight: 700, color: "white", lineHeight: 1 }}>
                    {card.value}
                  </p>
                  {card.max && (
                    <p style={{ fontSize: "0.75rem", color: "#a0b4bf", marginTop: "0.4rem" }}>
                      max {card.max}
                    </p>
                  )}
                </div>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: `${card.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <card.icon size={22} color={card.color} />
                </div>
              </div>

              {/* Barre de progression pour les écoles */}
              {card.max && (
                <div style={{ marginTop: "1rem" }}>
                  <div style={{ height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 2 }}>
                    <div style={{ height: 4, width: `${(card.value / card.max) * 100}%`, background: card.color, borderRadius: 2, transition: "width 0.5s" }} />
                  </div>
                  <p style={{ fontSize: "0.7rem", color: "#a0b4bf", marginTop: "0.4rem" }}>
                    {card.value}/{card.max} utilisées
                  </p>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Actions rapides */}
      <div
        style={{
          background: "rgba(0,52,89,0.5)",
          border: "1px solid rgba(0,126,167,0.3)",
          borderRadius: 14,
          padding: "1.5rem",
          marginBottom: "1.5rem",
        }}
      >
        <h2 style={{ color: "white", fontSize: "1rem", fontWeight: 600, marginBottom: "1rem" }}>
          Actions rapides
        </h2>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {[
            { label: "Nouvelle école",  href: "/dashboard/super-admin/ecoles", color: "#09b3f7" },
            { label: "Nouveau cycle",   href: "/dashboard/super-admin/cycles", color: "#0f789b" },
            { label: "Nouvel admin",    href: "/dashboard/super-admin/admins", color: "#f59e0b" },
          ].map((action) => (
            <Link
              key={action.label}
              href={action.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.625rem 1.25rem",
                borderRadius: 8,
                background: `${action.color}20`,
                border: `1px solid ${action.color}40`,
                color: action.color,
                fontSize: "0.875rem",
                fontWeight: 500,
                textDecoration: "none",
                transition: "all 0.15s",
              }}
            >
              <Plus size={15} />
              {action.label}
            </Link>
          ))}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}