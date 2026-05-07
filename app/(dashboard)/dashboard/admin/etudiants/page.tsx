"use client"

import { useEffect, useState } from "react"
import { Users, Plus, X, Check, Loader2, Mail, Edit2, Trash2 } from "lucide-react"

interface Promotion { id: string; annee_academique: string; niveau: { libelle: string; filiere: { nom: string } } }
interface Etudiant {
  id: string; matricule: string
  user: { id: string; nom: string; prenom: string; email: string; statut: boolean }
  promotion: Promotion
}

type ModalMode = "create" | "edit" | null

export default function EtudiantsPage() {
  const [items, setItems] = useState<Etudiant[]>([])
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<ModalMode>(null)
  const [selected, setSelected] = useState<Etudiant | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [tempPass, setTempPass] = useState("")
  const [search, setSearch] = useState("")
  const [form, setForm] = useState({
    nom: "", prenom: "", email: "", matricule: "", promotionId: "", statut: true
  })

  const load = async () => {
    try {
      const [e, p] = await Promise.all([
        fetch("/api/admin/etudiants").then(r => r.json()),
        fetch("/api/admin/promotions").then(r => r.json()),
      ])
      setItems(Array.isArray(e) ? e : [])
      setPromotions(Array.isArray(p) ? p : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setSelected(null)
    setForm({ nom: "", prenom: "", email: "", matricule: "", promotionId: "", statut: true })
    setTempPass("")
    setError("")
    setModal("create")
  }

  const openEdit = (etudiant: Etudiant) => {
    setSelected(etudiant)
    setForm({
      nom: etudiant.user.nom,
      prenom: etudiant.user.prenom,
      email: etudiant.user.email,
      matricule: etudiant.matricule,
      promotionId: etudiant.promotion.id,
      statut: etudiant.user.statut
    })
    setError("")
    setModal("edit")
  }

  const closeModal = () => {
    setModal(null)
    setSelected(null)
    setTempPass("")
    setError("")
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const r = await fetch("/api/admin/etudiants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const d = await r.json()
    if (!r.ok) { setError(d.error); setSaving(false); return }
    setTempPass(d.tempPassword)
    setSaving(false)
    load()
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected) return
    setSaving(true)
    setError("")
    const r = await fetch(`/api/admin/etudiants/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (!r.ok) { const d = await r.json(); setError(d.error); setSaving(false); return }
    setSaving(false)
    closeModal()
    load()
  }

  const handleDelete = async (etudiant: Etudiant) => {
    if (!confirm(`Supprimer ${etudiant.user.prenom} ${etudiant.user.nom} ?`)) return
    await fetch(`/api/admin/etudiants/${etudiant.id}`, { method: "DELETE" })
    load()
  }

  const filtered = items.filter(e =>
    `${e.user.nom} ${e.user.prenom} ${e.matricule}`.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
        <div style={{ width: 28, height: 28, border: "3px solid #10b981", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Étudiants</h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem" }}>{items.length} étudiant(s)</p>
        </div>
        <button
          onClick={openCreate}
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#10b981", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}
        >
          <Plus size={15} /> Nouvel étudiant
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: "1.25rem" }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom ou matricule..."
          style={{ width: "100%", padding: "0.625rem 1rem", borderRadius: 8, background: "#1e293b", border: "1px solid rgba(16,185,129,0.2)", color: "white", fontSize: "0.875rem", outline: "none" }}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "#1e293b", borderRadius: 14 }}>
          <Users size={40} color="#334155" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>{search ? "Aucun résultat" : "Aucun étudiant"}</p>
        </div>
      ) : (
        <div style={{ background: "#1e293b", borderRadius: 12, overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
            <thead>
              <tr style={{ background: "rgba(15,23,42,0.5)" }}>
                <th style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b" }}>Étudiant</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b" }}>Matricule</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b" }}>Filière / Niveau</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b" }}>Promotion</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b" }}>Statut</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.7rem", fontWeight: 600, color: "#64748b" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(16,185,129,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#10b981" }}>{item.user.prenom[0]}{item.user.nom[0]}</span>
                      </div>
                      <div>
                        <p style={{ color: "white", fontSize: "0.875rem" }}>{item.user.prenom} {item.user.nom}</p>
                        <p style={{ color: "#64748b", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "0.25rem" }}><Mail size={11} />{item.user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <span style={{ padding: "0.2rem 0.5rem", borderRadius: 4, background: "rgba(16,185,129,0.1)", color: "#34d399", fontSize: "0.75rem", fontWeight: 600 }}>{item.matricule}</span>
                  </td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>{item.promotion?.niveau?.filiere?.nom} / {item.promotion?.niveau?.libelle}</td>
                  <td style={{ padding: "0.875rem 1rem", color: "#94a3b8", fontSize: "0.8rem" }}>{item.promotion?.annee_academique}</td>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <span style={{ padding: "0.2rem 0.6rem", borderRadius: 20, fontSize: "0.7rem", fontWeight: 600, background: item.user.statut ? "rgba(16,185,129,0.15)" : "rgba(107,114,128,0.15)", color: item.user.statut ? "#10b981" : "#6b7280" }}>
                      {item.user.statut ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td style={{ padding: "0.875rem 1rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button onClick={() => openEdit(item)} style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 6, padding: "0.35rem 0.6rem", cursor: "pointer", color: "#3b82f6" }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(item)} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6, padding: "0.35rem 0.6rem", cursor: "pointer", color: "#ef4444" }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#1e293b", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 440 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>
                {modal === "create" ? (tempPass ? "Étudiant créé !" : "Nouvel étudiant") : "Modifier l'étudiant"}
              </h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {tempPass && modal === "create" ? (
              <div>
                <div style={{ padding: "1.25rem", borderRadius: 10, background: "rgba(16,185,129,0.1)", textAlign: "center", marginBottom: "1rem" }}>
                  <p style={{ color: "#10b981", fontSize: "0.875rem", marginBottom: "0.75rem" }}>Compte créé</p>
                  <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "0.5rem" }}>Mot de passe temporaire :</p>
                  <p style={{ color: "white", fontSize: "1.25rem", fontWeight: 700, fontFamily: "monospace" }}>{tempPass}</p>
                </div>
                <button onClick={closeModal} style={{ width: "100%", padding: "0.75rem", borderRadius: 8, border: "none", background: "#10b981", color: "white", cursor: "pointer", fontWeight: 600 }}>Fermer</button>
              </div>
            ) : (
              <>
                {error && <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}
                <form onSubmit={modal === "create" ? handleCreate : handleEdit}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    <div><label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Prénom *</label><input type="text" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(16,185,129,0.2)", color: "white" }} /></div>
                    <div><label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Nom *</label><input type="text" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(16,185,129,0.2)", color: "white" }} /></div>
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}><label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(16,185,129,0.2)", color: "white" }} /></div>
                  <div style={{ marginBottom: "0.75rem" }}><label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Matricule *</label><input type="text" value={form.matricule} onChange={(e) => setForm({ ...form, matricule: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(16,185,129,0.2)", color: "white" }} /></div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Promotion *</label>
                    <select value={form.promotionId} onChange={(e) => setForm({ ...form, promotionId: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(16,185,129,0.2)", color: "white" }}>
                      <option value="">Sélectionner</option>
                      {promotions.map(p => <option key={p.id} value={p.id}>{p.annee_academique} — {p.niveau?.libelle}</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: "1.5rem" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                      <input type="checkbox" checked={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.checked })} />
                      <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Compte actif</span>
                    </label>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button type="button" onClick={closeModal} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(16,185,129,0.2)", background: "transparent", color: "#94a3b8", cursor: "pointer" }}>Annuler</button>
                    <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "none", background: saving ? "rgba(16,185,129,0.5)" : "#10b981", color: "white", cursor: "pointer", fontWeight: 600 }}>
                      {saving ? "..." : <><Check size={14} />{modal === "create" ? "Créer" : "Enregistrer"}</>}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } input:focus, select:focus { border-color: #10b981 !important; }`}</style>
    </div>
  )
}