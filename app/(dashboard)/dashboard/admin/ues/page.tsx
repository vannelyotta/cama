"use client"

import { useEffect, useState } from "react"
import { BookOpen, Plus, Trash2, X, Check, Loader2 } from "lucide-react"

interface Niveau { id: string; libelle: string; filiere: {nom: string} }
interface Enseignant{ id: string; nom: string; prenom: string}
interface UE { id: string; code: string; intitule: string; credits_ECTS: number; coefficient: number; semestre: number; niveau: Niveau; enseignant: Enseignant | null }

export default function UEsPage() {
    const [items, setItems] = useState<UE[]>([])
    const [niveaux, setNiveaux] = useState<Niveau[]>([])
    const [enseignants, setEnseignants] = useState<Enseignant[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [form, setForm] = useState({
        code: "", intitule: "", credits_ECTS: "3", 
        coefficient: "1", volume_horaire: "30",
        semestre: "1", niveauId: "", enseignantId: "",
    })

    const load = async () => {
        const [u, n, e] = await Promise.all([
            fetch("/api/admin/ues").then((r) => r.json()),
            fetch("/api/admin/niveaux").then((r) => r.json()),
            fetch("/api/admin/enseignants").then((r) => r.json()),
        ])
        setItems(Array.isArray(u) ? u : [])
        setNiveaux(Array.isArray(n) ? n : [])
        setEnseignants(Array.isArray(e) ? e : [])
        setLoading(false)
    }

    useEffect(() => { load() }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError("")
        const r = await fetch("/api/admin/ues", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({...form, enseignantId: form.enseignantId || null }),
        })
        const d = await r.json()
        if (!r.ok) { setError(d.error); setSaving(false); return}
        setShowModal(false)
        setForm({ code: "", intitule: "", credits_ECTS: "3", coefficient: "1", volume_horaire:"30", semestre: "1", niveauId: "", enseignantId: ""})
        setSaving(false)
        load()
    }

    if (loading) return (
        <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
            <Loader2 size={28} color="#8b5cf6" style={{ animation: "spin 1s linear infinite" }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    )

    return (
        <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Unités d`enseignement</h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem" }}>{items.length} UE enregistrée(s)</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#8b5cf6", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
          <Plus size={15} /> Nouvelle UE
        </button>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "#1e293b", borderRadius: 14, border: "1px dashed rgba(139,92,246,0.3)" }}>
          <BookOpen size={40} color="#334155" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>Aucune UE enregistrée</p>
        </div>
      ) : (
        <div style={{ background: "#1e293b", border: "1px solid rgba(139,92,246,0.12)", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(15,23,42,0.5)" }}>
                {["Code", "Intitulé", "Crédits", "Coeff.", "Sem.", "Niveau", "Enseignant", ""].map((h) => (
                  <th key={h} style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} style={{ borderTop: "1px solid rgba(139,92,246,0.08)" }}>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <span style={{ padding: "0.2rem 0.5rem", borderRadius: 4, background: "rgba(139,92,246,0.15)", color: "#a78bfa", fontSize: "0.75rem", fontWeight: 700 }}>{item.code}</span>
                  </td>
                  <td style={{ padding: "0.875rem 1rem", color: "white", fontWeight: 500, fontSize: "0.875rem" }}>{item.intitule}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem", textAlign: "center" }}>{item.credits_ECTS}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem", textAlign: "center" }}>{item.coefficient}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem", textAlign: "center" }}>S{item.semestre}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>{item.niveau?.libelle}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>
                    {item.enseignant ? `${item.enseignant.prenom} ${item.enseignant.nom}` : <span style={{ color: "#475569" }}>Non assigné</span>}
                  </td>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <button onClick={async () => { if (!confirm("Supprimer ?")) return; await fetch(`/api/admin/ues/${item.id}`, { method: "DELETE" }); load() }} style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 6, padding: "0.35rem", cursor: "pointer", color: "#ef4444" }}>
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
          <div style={{ background: "#1e293b", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>Nouvelle UE</h2>
              <button onClick={() => { setShowModal(false); setError("") }} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {error && <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                {[
                  { key: "code",     label: "Code",     ph: "INF201" },
                  { key: "intitule", label: "Intitulé", ph: "Algorithmique" },
                ].map((f) => (
                  <div key={f.key} style={{ gridColumn: f.key === "intitule" ? "span 1" : "span 1" }}>
                    <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>{f.label} *</label>
                    <input type="text" value={form[f.key as keyof typeof form]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.ph} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(139,92,246,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }} />
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                {[
                  { key: "credits_ECTS",  label: "Crédits ECTS", type: "number" },
                  { key: "coefficient",   label: "Coefficient",   type: "number" },
                  { key: "volume_horaire",label: "Vol. horaire",  type: "number" },
                ].map((f) => (
                  <div key={f.key}>
                    <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>{f.label} *</label>
                    <input type={f.type} value={form[f.key as keyof typeof form]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required min="1" style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(139,92,246,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }} />
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>Semestre *</label>
                <select value={form.semestre} onChange={(e) => setForm({ ...form, semestre: e.target.value })} style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(139,92,246,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}>
                  {[1, 2, 3, 4, 5, 6].map((s) => <option key={s} value={s}>Semestre {s}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>Niveau *</label>
                <select value={form.niveauId} onChange={(e) => setForm({ ...form, niveauId: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(139,92,246,0.25)", color: form.niveauId ? "white" : "#475569", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}>
                  <option value="">Sélectionner un niveau</option>
                  {niveaux.map((n) => <option key={n.id} value={n.id}>{n.libelle} — {n.filiere?.nom}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.375rem" }}>Enseignant (optionnel)</label>
                <select value={form.enseignantId} onChange={(e) => setForm({ ...form, enseignantId: e.target.value })} style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(139,92,246,0.25)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}>
                  <option value="">Non assigné</option>
                  {enseignants.map((e) => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
                </select>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button type="button" onClick={() => { setShowModal(false); setError("") }} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(139,92,246,0.2)", background: "transparent", color: "#94a3b8", cursor: "pointer" }}>Annuler</button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "none", background: saving ? "rgba(139,92,246,0.5)" : "#8b5cf6", color: "white", cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}>
                  {saving ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />...</> : <><Check size={14} />Créer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #1e293b; } input:focus, select:focus { border-color: #8b5cf6 !important; }`}</style>
    </div>
    )
    
}