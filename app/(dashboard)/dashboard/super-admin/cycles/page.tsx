"use client"

import { useEffect, useState } from "react"
import { Layers, Plus, Trash2, X, Check, Loader2 } from "lucide-react"

interface Ecole { id: string; nom: string; code: string }
interface Cycle  { id: string; nom: string; duree: number; ecole: Ecole; filieres: { id: string }[] }

const TYPES = ["BTS","HND", "DUT","Licence Professionnelle", "Licence Technologie", "Bachelor","Master Professionnel", "Classe.Prep.Int"]

export default function CyclesPage() {
  const [cycles, setCycles]       = useState<Cycle[]>([])
  const [ecoles, setEcoles]       = useState<Ecole[]>([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState("")
  const [form, setForm]           = useState({ nom: "", duree: "2", ecoleId: "" })

  const load = async () => {
    const [c, e] = await Promise.all([
      fetch("/api/cycles").then((r) => r.json()),
      fetch("/api/ecoles").then((r) => r.json()),
    ])
    setCycles(Array.isArray(c) ? c : [])
    setEcoles(Array.isArray(e) ? e : [])
    setLoading(false)
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const r = await fetch("/api/cycles", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(form),
    })
    const d = await r.json()
    if (!r.ok) { setError(d.error); setSaving(false); return }
    setShowModal(false)
    setForm({ nom: "", duree: "2", ecoleId: "" })
    setSaving(false)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce cycle ?")) return
    await fetch(`/api/cycles/${id}`, { method: "DELETE" })
    load()
  }

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
        <Loader2 size={28} color="#00a8e8" style={{ animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Cycles</h1>
          <p style={{ color: "#a0b4bf", fontSize: "0.875rem" }}>BTS, Licence, Master, CPI…</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#007ea7", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}
        >
          <Plus size={16} />
          Nouveau cycle
        </button>
      </div>

      {cycles.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "rgba(0,52,89,0.3)", borderRadius: 14, border: "1px dashed rgba(0,126,167,0.4)" }}>
          <Layers size={48} color="#a0b4bf" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#a0b4bf" }}>Aucun cycle enregistré</p>
        </div>
      ) : (
        <div style={{ background: "rgba(0,52,89,0.5)", border: "1px solid rgba(0,126,167,0.3)", borderRadius: 14, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(0,23,31,0.5)" }}>
                {["Cycle", "École", "Durée", "Filières", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "0.875rem 1.25rem", textAlign: "left", fontSize: "0.75rem", fontWeight: 600, color: "#a0b4bf", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cycles.map((cycle, i) => (
                <tr key={cycle.id} style={{ borderTop: "1px solid rgba(0,126,167,0.15)" }}>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#007ea7" }} />
                      <span style={{ color: "white", fontWeight: 500 }}>{cycle.nom}</span>
                    </div>
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <span style={{ padding: "0.2rem 0.6rem", borderRadius: 4, background: "rgba(0,168,232,0.1)", color: "#00a8e8", fontSize: "0.75rem", fontWeight: 600 }}>
                      {cycle.ecole?.code}
                    </span>
                    <span style={{ color: "#a0b4bf", fontSize: "0.8rem", marginLeft: "0.5rem" }}>{cycle.ecole?.nom}</span>
                  </td>
                  <td style={{ padding: "1rem 1.25rem", color: "#a0b4bf", fontSize: "0.875rem" }}>
                    {cycle.duree} an{cycle.duree > 1 ? "s" : ""}
                  </td>
                  <td style={{ padding: "1rem 1.25rem", color: "#a0b4bf", fontSize: "0.875rem" }}>
                    {cycle.filieres?.length ?? 0}
                  </td>
                  <td style={{ padding: "1rem 1.25rem" }}>
                    <button
                      onClick={() => handleDelete(cycle.id)}
                      style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 6, padding: "0.375rem 0.625rem", cursor: "pointer", color: "#ef4444", display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.8rem" }}
                    >
                      <Trash2 size={13} />
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#003459", border: "1px solid rgba(0,126,167,0.4)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 440 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>Nouveau cycle</h2>
              <button onClick={() => { setShowModal(false); setError("") }} style={{ background: "none", border: "none", cursor: "pointer", color: "#a0b4bf" }}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{ padding: "0.75rem 1rem", borderRadius: 8, background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.3)", color: "#ef4444", fontSize: "0.875rem", marginBottom: "1rem" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleCreate}>
              {/* Type de cycle */}
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#a0b4bf", fontWeight: 500, marginBottom: "0.4rem" }}>
                  Type de cycle *
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, nom: type })}
                      style={{
                        padding: "0.4rem 1rem",
                        borderRadius: 6,
                        border: "1px solid",
                        borderColor: form.nom === type ? "#007ea7" : "rgba(0,126,167,0.3)",
                        background: form.nom === type ? "rgba(0,126,167,0.2)" : "transparent",
                        color: form.nom === type ? "#00a8e8" : "#a0b4bf",
                        cursor: "pointer",
                        fontSize: "0.875rem",
                        fontWeight: form.nom === type ? 600 : 400,
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* École */}
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#a0b4bf", fontWeight: 500, marginBottom: "0.4rem" }}>
                  École *
                </label>
                <select
                  value={form.ecoleId}
                  onChange={(e) => setForm({ ...form, ecoleId: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: 8, background: "rgba(0,23,31,0.5)", border: "1px solid rgba(0,126,167,0.35)", color: form.ecoleId ? "white" : "#4a6572", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                >
                  <option value="">Sélectionner une école</option>
                  {ecoles.map((e) => (
                    <option key={e.id} value={e.id}>{e.nom} ({e.code})</option>
                  ))}
                </select>
              </div>

              {/* Durée */}
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#a0b4bf", fontWeight: 500, marginBottom: "0.4rem" }}>
                  Durée (en années) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={form.duree}
                  onChange={(e) => setForm({ ...form, duree: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: 8, background: "rgba(0,23,31,0.5)", border: "1px solid rgba(0,126,167,0.35)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setError("") }}
                  style={{ flex: 1, padding: "0.75rem", borderRadius: 8, border: "1px solid rgba(0,126,167,0.35)", background: "transparent", color: "#a0b4bf", cursor: "pointer", fontSize: "0.875rem" }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ flex: 1, padding: "0.75rem", borderRadius: 8, border: "none", background: saving ? "rgba(0,126,167,0.5)" : "#007ea7", color: "white", cursor: saving ? "not-allowed" : "pointer", fontSize: "0.875rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                >
                  {saving ? <><Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />Création...</> : <><Check size={15} />Créer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #003459; } input:focus, select:focus { border-color: #00a8e8 !important; }`}</style>
    </div>
  )
}