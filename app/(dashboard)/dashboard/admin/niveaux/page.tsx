"use client"

import { useEffect, useState } from "react"
import { GraduationCap, Plus, Trash2, X, Check, Loader2 } from "lucide-react"

interface Filiere { id: string; nom: string; code: string }
interface Niveau  { id: string; libelle: string; annee: number; filiere: Filiere; ues: { id: string }[]; promotions: { id: string }[] }

export default function NiveauxPage() {
  const [items, setItems]         = useState<Niveau[]>([])
  const [filieres, setFilieres]   = useState<Filiere[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState("")
  const [form, setForm]           = useState({ libelle: "", annee: "1", filiereId: "" })

  const load = async () => {
    const [n, f] = await Promise.all([
      fetch("/api/admin/niveaux").then((r) => r.json()),
      fetch("/api/admin/filieres").then((r) => r.json()),
    ])
    setItems(Array.isArray(n) ? n : [])
    setFilieres(Array.isArray(f) ? f : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const r = await fetch("/api/admin/niveaux", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const d = await r.json()
    if (!r.ok) { setError(d.error); setSaving(false); return }
    setShowModal(false)
    setForm({ libelle: "", annee: "1", filiereId: "" })
    setSaving(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce niveau ?")) return
    await fetch(`/api/admin/niveaux/${id}`, { method: "DELETE" })
    load()
  }

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
      <Loader2 size={28} color="#6366f1" style={{ animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Niveaux</h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem" }}>{items.length} niveau(x) enregistré(s)</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#6366f1", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
          <Plus size={15} /> Nouveau niveau
        </button>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "#1e293b", borderRadius: 14, border: "1px dashed rgba(99,102,241,0.3)" }}>
          <GraduationCap size={40} color="#334155" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucun niveau enregistré</p>
        </div>
      ) : (
        <div style={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.12)", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(15,23,42,0.5)" }}>
                {["Libellé", "Année", "Filière", "UE", "Promotions", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} style={{ borderTop: "1px solid rgba(99,102,241,0.08)" }}>
                  <td style={{ padding: "0.875rem 1rem", color: "white", fontWeight: 500 }}>{item.libelle}</td>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <span style={{ padding: "0.2rem 0.6rem", borderRadius: 4, background: "rgba(99,102,241,0.15)", color: "#818cf8", fontSize: "0.75rem", fontWeight: 600 }}>
                      Année {item.annee}
                    </span>
                  </td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>{item.filiere?.nom}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>{item.ues?.length ?? 0}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>{item.promotions?.length ?? 0}</td>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <button
                      onClick={() => handleDelete(item.id)}
                      style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: "0.35rem 0.6rem", cursor: "pointer", color: "#ef4444", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "0.3rem" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 420 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>Nouveau niveau</h2>
              <button onClick={() => { setShowModal(false); setError("") }} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {error && <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "0.875rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>Libellé *</label>
                <input type="text" value={form.libelle} onChange={(e) => setForm({ ...form, libelle: e.target.value })} placeholder="Ex : Licence 1, BTS 2..." required style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(99,102,241,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }} />
              </div>

              <div style={{ marginBottom: "0.875rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>Année dans le cycle *</label>
                <select value={form.annee} onChange={(e) => setForm({ ...form, annee: e.target.value })} style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(99,102,241,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>Année {n}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>Filière *</label>
                <select value={form.filiereId} onChange={(e) => setForm({ ...form, filiereId: e.target.value })} required style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(99,102,241,0.25)", color: form.filiereId ? "white" : "#475569", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}>
                  <option value="">Sélectionner une filière</option>
                  {filieres.map((f) => <option key={f.id} value={f.id}>{f.nom} ({f.code})</option>)}
                </select>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button type="button" onClick={() => { setShowModal(false); setError("") }} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(99,102,241,0.2)", background: "transparent", color: "#94a3b8", cursor: "pointer" }}>Annuler</button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "#6366f1", color: "white", cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}>
                  {saving ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />Création...</> : <><Check size={14} />Créer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } input:focus, select:focus { border-color: #6366f1 !important; } select option { background: #1e293b; }`}</style>
    </div>
  )
}