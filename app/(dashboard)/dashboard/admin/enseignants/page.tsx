"use client"

import { useEffect, useState } from "react"
import { UserCog, Plus, X, Check, Loader2, Mail, BookOpen, Edit2, Trash2, GraduationCap, Fingerprint, IdCard, VenusMars } from "lucide-react"

interface Enseignant {
  id: string
  // Structure directe (sans user imbriqué)
  nom?: string
  prenom?: string
  email?: string
  statut?: boolean
  // Structure avec user imbriqué
  user?: {
    id: string
    nom: string
    prenom: string
    email: string
    statut: boolean
  }
  // Profil enseignant
  specialite?: string
  dernier_diplome?: string
  nui?: string
  cni?: string
  grade?: string
  sexe?: string
  enseignantProfile?: {
    specialite: string
    dernier_diplome: string
    nui: string
    cni: string
    grade: string
    sexe: string
  }
  ueEnseignant?: { id: string; code: string; intitule: string }[]
}

type ModalMode = "create" | "edit" | null

const GRADES = [
  { value: "DOCTEUR", label: "Dr. (Doctorant/Docteur)" },
  { value: "PLET", label: "PLET" },
  { value: "PLEG", label: "PLEG" },
  { value: "PROFESSEUR", label: "Professeur" },
  { value: "MAITRE_DE_CONFERENCES", label: "Maître de Conférences" },
  { value: "INGENIEUR", label: "Ingénieur" },
  { value: "AUTRE", label: "Autre" },
]

const SEXES = [
  { value: "MASCULIN", label: "Masculin ♂️" },
  { value: "FEMININ", label: "Féminin ♀️" },
]

const DIPLOMES = [
  "Doctorat (PhD)",
  "HDR",
  "Master / DEA / DESS",
  "Diplôme d'Ingénieur",
  "Licence",
  "BTS / DUT",
  "Autre",
]

export default function EnseignantsPage() {
  const [items, setItems] = useState<Enseignant[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<ModalMode>(null)
  const [selected, setSelected] = useState<Enseignant | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [tempPass, setTempPass] = useState("")
  const [search, setSearch] = useState("")
  const [form, setForm] = useState({
    nom: "", prenom: "", email: "", specialite: "",
    dernier_diplome: "", nui: "", cni: "", grade: "DOCTEUR", sexe: "MASCULIN", statut: true
  })

  const load = async () => {
    try {
      const res = await fetch("/api/admin/enseignants")
      const data = await res.json()
      console.log("Données API enseignants:", data)
      setItems(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Erreur chargement enseignants:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // Helpers sécurisés (sans any)
  const getNom = (item: Enseignant): string => {
    if (item.user?.nom) return item.user.nom
    if (item.nom) return item.nom
    return ""
  }

  const getPrenom = (item: Enseignant): string => {
    if (item.user?.prenom) return item.user.prenom
    if (item.prenom) return item.prenom
    return ""
  }

  const getEmail = (item: Enseignant): string => {
    if (item.user?.email) return item.user.email
    if (item.email) return item.email
    return ""
  }

  const getStatut = (item: Enseignant): boolean => {
    if (item.user?.statut !== undefined) return item.user.statut
    if (item.statut !== undefined) return item.statut
    return true
  }

  const getSpecialite = (item: Enseignant): string => {
    if (item.enseignantProfile?.specialite) return item.enseignantProfile.specialite
    if (item.specialite) return item.specialite
    return ""
  }

  const getDernierDiplome = (item: Enseignant): string => {
    if (item.enseignantProfile?.dernier_diplome) return item.enseignantProfile.dernier_diplome
    if (item.dernier_diplome) return item.dernier_diplome
    return ""
  }

  const getNui = (item: Enseignant): string => {
    if (item.enseignantProfile?.nui) return item.enseignantProfile.nui
    if (item.nui) return item.nui
    return ""
  }

  const getCni = (item: Enseignant): string => {
    if (item.enseignantProfile?.cni) return item.enseignantProfile.cni
    if (item.cni) return item.cni
    return ""
  }

  const getGrade = (item: Enseignant): string => {
    if (item.enseignantProfile?.grade) return item.enseignantProfile.grade
    if (item.grade) return item.grade
    return "DOCTEUR"
  }

  const getSexe = (item: Enseignant): string => {
    if (item.enseignantProfile?.sexe) return item.enseignantProfile.sexe
    if (item.sexe) return item.sexe
    return "MASCULIN"
  }

  const openCreate = () => {
    setSelected(null)
    setForm({
      nom: "", prenom: "", email: "", specialite: "",
      dernier_diplome: "", nui: "", cni: "", grade: "DOCTEUR", sexe: "MASCULIN", statut: true
    })
    setTempPass("")
    setError("")
    setModal("create")
  }

  const openEdit = (item: Enseignant) => {
    setSelected(item)
    setForm({
      nom: getNom(item),
      prenom: getPrenom(item),
      email: getEmail(item),
      specialite: getSpecialite(item),
      dernier_diplome: getDernierDiplome(item),
      nui: getNui(item),
      cni: getCni(item),
      grade: getGrade(item),
      sexe: getSexe(item),
      statut: getStatut(item)
    })
    setError("")
    setModal("edit")

    console.log("ID à modifier:", item.id) 
    setSelected(item)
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
    const r = await fetch("/api/admin/enseignants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        specialite: form.specialite,
        dernier_diplome: form.dernier_diplome,
        nui: form.nui,
        cni: form.cni,
        grade: form.grade,
        sexe: form.sexe,
      }),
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
  try {
    const r = await fetch(`/api/admin/enseignants/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        specialite: form.specialite,
        dernier_diplome: form.dernier_diplome,
        nui: form.nui,
        cni: form.cni,
        grade: form.grade,
        sexe: form.sexe,
        statut: form.statut
      }),
    })
    
    const data = await r.json()
    
    if (!r.ok) { 
      setError(data.error || "Erreur lors de la modification")
      setSaving(false)
      return 
    }
    
    setSaving(false)
    closeModal()
    load() // Recharger la liste
  } catch (err) {
    console.error("Erreur edit:", err)
    setError("Erreur réseau")
    setSaving(false)
  }
}

const handleDelete = async (item: Enseignant) => {
  if (!confirm(`Supprimer ${getPrenom(item)} ${getNom(item)} ? Cette action est irréversible.`)) return
  
  try {
    const r = await fetch(`/api/admin/enseignants/${item.id}`, { method: "DELETE" })
    const data = await r.json()
    
    if (!r.ok) {
      alert(data.error || "Erreur lors de la suppression")
      return
    }
    
    load() // Recharger la liste
  } catch (err) {
    console.error("Erreur delete:", err)
    alert("Erreur réseau")
  }
}

  const getGradeLabel = (value: string) => {
    const g = GRADES.find(g => g.value === value)
    return g ? g.label : value
  }

  const getSexeIcon = (sexe: string) => {
    return sexe === "MASCULIN" ? "♂️" : "♀️"
  }

  const filtered = items.filter(item => {
    const searchLower = search.toLowerCase()
    return `${getNom(item)} ${getPrenom(item)} ${getEmail(item)} ${getSpecialite(item)}`.toLowerCase().includes(searchLower)
  })

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
        <div style={{ width: 28, height: 28, border: "3px solid #f59e0b", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>Enseignants</h1>
          <p style={{ color: "#64748b", fontSize: "0.875rem" }}>{items.length} enseignant(s)</p>
        </div>
        <button
          onClick={openCreate}
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#f59e0b", border: "none", color: "white", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}
        >
          <Plus size={15} /> Nouvel enseignant
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: "1.25rem" }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom, email ou spécialité..."
          style={{ width: "100%", padding: "0.625rem 1rem", borderRadius: 8, background: "#1e293b", border: "1px solid rgba(245,158,11,0.2)", color: "white", fontSize: "0.875rem", outline: "none" }}
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "#1e293b", borderRadius: 14 }}>
          <UserCog size={40} color="#334155" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#64748b" }}>{search ? "Aucun résultat" : "Aucun enseignant"}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {filtered.map((item) => {
            const nom = getNom(item)
            const prenom = getPrenom(item)
            const email = getEmail(item)
            const statut = getStatut(item)
            const specialite = getSpecialite(item)
            const dernier_diplome = getDernierDiplome(item)
            const nui = getNui(item)
            const cni = getCni(item)
            const grade = getGrade(item)
            const sexe = getSexe(item)
            const ues = item.ueEnseignant || []

            return (
              <div key={item.id} style={{ background: "#1e293b", border: "1px solid rgba(245,158,11,0.12)", borderRadius: 12, padding: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", flex: 1 }}>
                    <div style={{ width: 50, height: 50, borderRadius: "50%", background: "rgba(245,158,11,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: "1rem", fontWeight: 700, color: "#f59e0b" }}>
                        {prenom.charAt(0)}{nom.charAt(0)}
                      </span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: "white", fontWeight: 600, marginBottom: "0.2rem", fontSize: "1rem" }}>
                        {getGradeLabel(grade)} {prenom} {nom}
                        <span style={{ marginLeft: "0.5rem", fontSize: "0.9rem" }}>{getSexeIcon(sexe)}</span>
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "0.3rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#64748b", fontSize: "0.75rem" }}>
                          <Mail size={11} />{email}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#64748b", fontSize: "0.75rem" }}>
                          <BookOpen size={11} />{specialite}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.7rem", color: "#475569" }}>
                        {dernier_diplome && (
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <GraduationCap size={12} />{dernier_diplome}
                          </span>
                        )}
                        {nui && (
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <Fingerprint size={12} />NUI: {nui}
                          </span>
                        )}
                        {cni && (
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <IdCard size={12} />CNI: {cni}
                          </span>
                        )}
                      </div>
                      {ues.length > 0 && (
                        <div style={{ display: "flex", gap: "0.375rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
                          {ues.map((ue) => (
                            <span key={ue.id} style={{ padding: "0.1rem 0.4rem", borderRadius: 3, background: "rgba(245,158,11,0.1)", color: "#fbbf24", fontSize: "0.65rem", fontWeight: 600 }}>
                              {ue.code}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ padding: "0.25rem 0.75rem", borderRadius: 20, fontSize: "0.7rem", fontWeight: 600, background: statut ? "rgba(16,185,129,0.15)" : "rgba(107,114,128,0.15)", color: statut ? "#10b981" : "#6b7280" }}>
                      {statut ? "Actif" : "Inactif"}
                    </span>
                    <button onClick={() => openEdit(item)} style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 6, padding: "0.35rem 0.6rem", cursor: "pointer", color: "#3b82f6" }}>
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(item)} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6, padding: "0.35rem 0.6rem", cursor: "pointer", color: "#ef4444" }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, overflowY: "auto", padding: "1rem" }}>
          <div style={{ background: "#1e293b", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>
                {modal === "create" ? (tempPass ? "Enseignant créé !" : "Nouvel enseignant") : "Modifier l'enseignant"}
              </h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><X size={18} /></button>
            </div>

            {tempPass && modal === "create" ? (
              <div>
                <div style={{ padding: "1.25rem", borderRadius: 10, background: "rgba(245,158,11,0.1)", textAlign: "center", marginBottom: "1rem" }}>
                  <p style={{ color: "#f59e0b", fontSize: "0.875rem", marginBottom: "0.75rem" }}>Compte créé</p>
                  <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "0.5rem" }}>Mot de passe temporaire :</p>
                  <p style={{ color: "white", fontSize: "1.25rem", fontWeight: 700, fontFamily: "monospace" }}>{tempPass}</p>
                </div>
                <button onClick={closeModal} style={{ width: "100%", padding: "0.75rem", borderRadius: 8, border: "none", background: "#f59e0b", color: "white", cursor: "pointer", fontWeight: 600 }}>Fermer</button>
              </div>
            ) : (
              <>
                {error && <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}
                <form onSubmit={modal === "create" ? handleCreate : handleEdit}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Prénom *</label>
                      <input type="text" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }} />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Nom *</label>
                      <input type="text" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }} />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Email *</label>
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }} />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Sexe</label>
                      <select value={form.sexe} onChange={(e) => setForm({ ...form, sexe: e.target.value })} style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }}>
                        {SEXES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Grade *</label>
                      <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }}>
                        {GRADES.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Spécialité *</label>
                      <input type="text" value={form.specialite} onChange={(e) => setForm({ ...form, specialite: e.target.value })} required style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: "0.75rem" }}>
                    <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Dernier diplôme</label>
                    <select value={form.dernier_diplome} onChange={(e) => setForm({ ...form, dernier_diplome: e.target.value })} style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }}>
                      <option value="">Sélectionner</option>
                      {DIPLOMES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>NUI</label>
                      <input type="text" value={form.nui} onChange={(e) => setForm({ ...form, nui: e.target.value })} placeholder="24E00123" style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }} />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "#94a3b8" }}>CNI</label>
                      <input type="text" value={form.cni} onChange={(e) => setForm({ ...form, cni: e.target.value })} placeholder="Numéro CNI" style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "#0f172a", border: "1px solid rgba(245,158,11,0.2)", color: "white" }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: "1.5rem" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                      <input type="checkbox" checked={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.checked })} />
                      <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Compte actif</span>
                    </label>
                  </div>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button type="button" onClick={closeModal} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(245,158,11,0.2)", background: "transparent", color: "#94a3b8", cursor: "pointer" }}>Annuler</button>
                    <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "none", background: saving ? "rgba(245,158,11,0.5)" : "#f59e0b", color: "white", cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}>
                      {saving ? <><div style={{ width: 14, height: 14, border: "2px solid white", borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} /></> : <><Check size={14} />{modal === "create" ? "Créer" : "Enregistrer"}</>}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input:focus, select:focus { border-color: #f59e0b !important; }
      `}</style>
    </div>
  )
}