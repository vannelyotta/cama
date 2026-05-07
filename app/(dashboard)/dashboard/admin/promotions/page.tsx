"use client"

import { useEffect,useState } from "react"
import { Trophy, Plus, Trash2, X, Check, Loader2 } from "lucide-react"

interface Niveau { id: string; libelle: string; filiere: {nom: string}}
interface Promotion { id: string; annee_academique: string; niveau: Niveau; etudiants: {id: string }[] }

export default function PromotionsPage() {
    const [items, setItems] = useState<Promotion[]>([])
    const [niveaux, setNiveaux] = useState<Niveau[]>([])
    const [loading, setLoading ] = useState(true)
    const [showModal, setShowModal ] = useState(false)
    const [saving, setSaving ] = useState(false)
    const [error, setError ] = useState("")
    const [form, setForm] = useState({
        annee_academique: "2025 - 2026", niveauId: "" 
    })

    const load = async () => {
        const [p, n] = await Promise.all([
            fetch("/api/admin/promotions").then((r) => r.json()),
            fetch("/api/admin/niveaux").then((r) => r.json()),
        ])
        setItems(Array.isArray(p) ? p : [])
        setNiveaux(Array.isArray(n) ? n : [])
        setLoading(false)
    }

    useEffect(() => {load()}, [])
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError("")
        const r = await fetch("/api/admin/promotions", {
            method: "POST",
            headers: { "Content-Type": "application/json"},
            body: JSON.stringify(form)
        })
        const d = await r.json()
        if (!r.ok) { setError(d.error); setSaving(false); return}
        setShowModal(false)
        setForm({annee_academique: "2025 - 2026", niveauId: ""})
        setSaving(false)
        load()
    }
    if (loading) return (
        <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
            <Loader2 size={28} color="#0ea5e9" style={{ animation: "spin 1s linear infinite" }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    )

    return (
        <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Promotions</h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem" }}>{items.length} promotion(s)</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#0ea5e9", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
          <Plus size={15} /> Nouvelle promotion
        </button>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "#1e293b", borderRadius: 14, border: "1px dashed rgba(14,165,233,0.3)" }}>
          <Trophy size={40} color="#334155" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucune promotion</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
          {items.map((item) => (
            <div key={item.id} style={{ background: "#1e293b", border: "1px solid rgba(14,165,233,0.15)", borderRadius: 12, padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <span style={{ padding: "0.2rem 0.6rem", borderRadius: 4, background: "rgba(14,165,233,0.15)", color: "#38bdf8", fontSize: "0.75rem", fontWeight: 700 }}>
                    {item.annee_academique}
                  </span>
                  <p style={{ color: "white", fontWeight: 600, marginTop: "0.5rem" }}>{item.niveau?.libelle}</p>
                  <p style={{ color: "#64748b", fontSize: "0.75rem" }}>{item.niveau?.filiere?.nom}</p>
                  <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginTop: "0.5rem" }}>
                    {item.etudiants?.length ?? 0} étudiant(s)
                  </p>
                </div>
                <button
                  onClick={async () => { if (!confirm("Supprimer ?")) return; await fetch(`/api/admin/promotions/${item.id}`, { method: "DELETE" }); load() }}
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: "0.375rem", cursor: "pointer", color: "#ef4444" }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#1e293b", border: "1px solid rgba(14,165,233,0.3)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 400 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>Nouvelle promotion</h2>
              <button onClick={() => { setShowModal(false); setError("") }} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {error && <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "0.875rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>Année académique *</label>
                <input type="text" value={form.annee_academique} onChange={(e) => setForm({ ...form, annee_academique: e.target.value })} placeholder="2024-2025" required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(14,165,233,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }} />
              </div>
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>Niveau *</label>
                <select value={form.niveauId} onChange={(e) => setForm({ ...form, niveauId: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(14,165,233,0.25)", color: form.niveauId ? "white" : "#475569", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}>
                  <option value="">Sélectionner un niveau</option>
                  {niveaux.map((n) => <option key={n.id} value={n.id}>{n.libelle} — {n.filiere?.nom}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button type="button" onClick={() => { setShowModal(false); setError("") }} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(14,165,233,0.2)", background: "transparent", color: "#94a3b8", cursor: "pointer" }}>Annuler</button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "none", background: saving ? "rgba(14,165,233,0.5)" : "#0ea5e9", color: "white", cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}>
                  {saving ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />...</> : <><Check size={14} />Créer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #1e293b; }`}</style>
    </div>
    )
}
