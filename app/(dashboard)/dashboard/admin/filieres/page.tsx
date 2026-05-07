"use client"

import { useEffect, useState } from "react"
import { Layers, Plus, Trash2, X, Check, Loader2 } from "lucide-react"

interface Cycle   { id: string; nom: string }
interface Filiere { id: string; nom: string; code: string; cycle: Cycle; niveaux: { id: string }[] }

export default function FilieresPage() {
  const [items, setItems]         = useState<Filiere[]>([])
  const [cycles, setCycles]       = useState<Cycle[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState("")
  const [form, setForm]           = useState({ nom: "", code: "", cycleId: "" })

  const load = async () => {
    const [f, c] = await Promise.all([
      fetch("/api/admin/filieres").then((r) => r.json()),
      fetch("/api/admin/cycles").then((r) => r.json()),
    ])
    setItems(Array.isArray(f) ? f : [])
    setCycles(Array.isArray(c) ? c : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const r = await fetch("/api/admin/filieres", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const d = await r.json()
    if (!r.ok) { setError(d.error); setSaving(false); return }
    setShowModal(false)
    setForm({ nom: "", code: "", cycleId: "" })
    setSaving(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer cette filière ?")) return
    await fetch(`/api/admin/filieres/${id}`, { method: "DELETE" })
    load()
  }

  const COLORS = ["#3b82f6", "#6366f1", "#8b5cf6", "#0ea5e9"]

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
      <Loader2 size={28} color="#3b82f6" style={{ animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Filières</h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem" }}>{items.length} filière(s) enregistrée(s)</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#3b82f6", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}
        >
          <Plus size={15} /> Nouvelle filière
        </button>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "#1e293b", borderRadius: 14, border: "1px dashed rgba(59,130,246,0.3)" }}>
          <Layers size={40} color="#334155" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucune filière. Créez-en une.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
          {items.map((item, i) => (
            <div
              key={item.id}
              style={{ background: "#1e293b", border: "1px solid rgba(59,130,246,0.12)", borderRadius: 12, padding: "1.25rem", position: "relative", overflow: "hidden" }}
            >
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: COLORS[i % COLORS.length] }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "white", fontWeight: 600, marginBottom: "0.25rem" }}>{item.nom}</p>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span style={{ padding: "0.15rem 0.5rem", borderRadius: 4, background: `${COLORS[i % COLORS.length]}20`, color: COLORS[i % COLORS.length], fontSize: "0.7rem", fontWeight: 700 }}>
                      {item.code}
                    </span>
                    <span style={{ color: "#64748b", fontSize: "0.75rem" }}>{item.cycle?.nom}</span>
                  </div>
                  <p style={{ color: "#64748b", fontSize: "0.75rem", marginTop: "0.5rem" }}>
                    {item.niveaux?.length ?? 0} niveau(x)
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: "0.375rem", cursor: "pointer", color: "#ef4444" }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#1e293b", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 420 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>Nouvelle filière</h2>
              <button onClick={() => { setShowModal(false); setError("") }} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {error && (
              <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {[
                { key: "nom",  label: "Nom",  ph: "Génie Informatique" },
                { key: "code", label: "Code", ph: "GI" },
              ].map((f) => (
                <div key={f.key} style={{ marginBottom: "0.875rem" }}>
                  <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>{f.label} *</label>
                  <input
                    type="text"
                    value={form[f.key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [f.key]: f.key === "code" ? e.target.value.toUpperCase() : e.target.value })}
                    placeholder={f.ph}
                    required
                    style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(59,130,246,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                  />
                </div>
              ))}

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.375rem" }}>Cycle *</label>
                <select
                  value={form.cycleId}
                  onChange={(e) => setForm({ ...form, cycleId: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(59,130,246,0.25)", color: form.cycleId ? "white" : "#475569", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                >
                  <option value="">Sélectionner un cycle</option>
                  {cycles.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button type="button" onClick={() => { setShowModal(false); setError("") }} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(59,130,246,0.2)", background: "transparent", color: "#94a3b8", cursor: "pointer", fontSize: "0.875rem" }}>
                  Annuler
                </button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "none", background: saving ? "rgba(59,130,246,0.5)" : "#3b82f6", color: "white", cursor: saving ? "not-allowed" : "pointer", fontSize: "0.875rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}>
                  {saving ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />Création...</> : <><Check size={14} />Créer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } input:focus, select:focus { border-color: #3b82f6 !important; } select option { background: #1e293b; }`}</style>
    </div>
  )
}