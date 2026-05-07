"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Building2, Save, Loader2, Check, AlertCircle, Layers } from "lucide-react"

interface Filiere { id: string; nom: string; code: string; cycle: { nom: string }; niveaux: { id: string }[] }
interface EcoleData { id: string; nom: string; code: string; filieres: Filiere[] }

export default function AdminEcolePage() {
  const [ecole, setEcole]     = useState<EcoleData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError]     = useState("")
  const [form, setForm]       = useState({ nom: "", code: "" })

  const load = async () => {
    const r = await fetch("/api/admin/ecole")
    const d = await r.json()
    setEcole(d)
    setForm({ nom: d.nom || "", code: d.code || "" })
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    setSuccess("")
    const r = await fetch("/api/admin/ecole", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const d = await r.json()
    if (!r.ok) { setError(d.error); setSaving(false); return }
    setSuccess("Informations mises à jour")
    setSaving(false)
    setTimeout(() => setSuccess(""), 3000)
  }

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
      <Loader2 size={28} color="#3b82f6" style={{ animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}>
        <Building2 size={20} color="#3b82f6" />
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white" }}>Mon école</h1>
      </div>
      <p style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "2rem" }}>
        Gérez les informations de votre établissement
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>

        {/* Infos */}
        <div style={{ background: "#1e293b", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 14, padding: "1.75rem" }}>
          <h2 style={{ color: "white", fontWeight: 600, fontSize: "0.95rem", marginBottom: "1.5rem" }}>Informations générales</h2>

          {success && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: 8, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", marginBottom: "1rem" }}>
              <Check size={15} color="#10b981" />
              <span style={{ color: "#10b981", fontSize: "0.8rem" }}>{success}</span>
            </div>
          )}
          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", marginBottom: "1rem" }}>
              <AlertCircle size={15} color="#ef4444" />
              <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>Nom de l`école *</label>
              <input type="text" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required style={{ width: "100%", padding: "0.75rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(59,130,246,0.2)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }} />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>Code *</label>
              <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required maxLength={10} style={{ width: "100%", padding: "0.75rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(59,130,246,0.2)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }} />
            </div>
            <button type="submit" disabled={saving} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, border: "none", background: saving ? "rgba(59,130,246,0.5)" : "#3b82f6", color: "white", cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, fontSize: "0.875rem" }}>
              {saving ? <><Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />Enregistrement...</> : <><Save size={15} />Enregistrer</>}
            </button>
          </form>
        </div>

        {/* Filières de l'école */}
        <div style={{ background: "#1e293b", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 14, padding: "1.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Layers size={17} color="#3b82f6" />
              <h2 style={{ color: "white", fontWeight: 600, fontSize: "0.95rem" }}>Filières de mon école</h2>
            </div>
            <Link href="/dashboard/admin/filieres" style={{ fontSize: "0.75rem", color: "#3b82f6", textDecoration: "none" }}>
              Gérer →
            </Link>
          </div>

          {ecole?.filieres?.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>
              <p style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "0.75rem" }}>
                Aucune filière. Créez-en une.
              </p>
              <Link href="/dashboard/admin/filieres" style={{ padding: "0.5rem 1rem", borderRadius: 8, background: "#3b82f6", color: "white", fontSize: "0.8rem", textDecoration: "none" }}>
                + Nouvelle filière
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {ecole?.filieres?.map((filiere, i) => {
                const COLORS = ["#3b82f6", "#6366f1", "#8b5cf6", "#0ea5e9"]
                const color = COLORS[i % COLORS.length]
                return (
                  <div
                    key={filiere.id}
                    style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      padding: "0.75rem 1rem",
                      background: `${color}08`,
                      border: `1px solid ${color}20`,
                      borderRadius: 8,
                      borderLeft: `3px solid ${color}`,
                    }}
                  >
                    <div>
                      <p style={{ color: "white", fontWeight: 500, fontSize: "0.875rem" }}>
                        {filiere.nom}
                      </p>
                      <p style={{ color: "#64748b", fontSize: "0.75rem" }}>
                        {filiere.code} · Cycle {filiere.cycle?.nom} · {filiere.niveaux?.length ?? 0} niveau(x)
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } input:focus { border-color: #3b82f6 !important; }`}</style>
    </div>
  )
}