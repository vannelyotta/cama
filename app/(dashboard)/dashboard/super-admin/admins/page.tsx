"use client"

import { useEffect, useState } from "react"
import {
  Shield, Plus, X, Check, Loader2,
  Mail, Building2, Trash2, Edit2, ToggleLeft, ToggleRight,
} from "lucide-react"

interface Ecole { id: string; nom: string; code: string }
interface Admin  {
  id: string; nom: string; prenom: string
  email: string; statut: boolean
  ecole: Ecole | null
}

type ModalMode = "create" | "edit" | null

export default function AdminsPage() {
  const [admins, setAdmins]       = useState<Admin[]>([])
  const [ecoles, setEcoles]       = useState<Ecole[]>([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState<ModalMode>(null)
  const [selected, setSelected]   = useState<Admin | null>(null)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState("")
  const [tempPass, setTempPass]   = useState("")
  const [form, setForm] = useState({
    nom: "", prenom: "", email: "", ecoleId: "",
  })

  const load = async () => {
    const [a, e] = await Promise.all([
      fetch("/api/admins").then((r) => r.json()),
      fetch("/api/ecoles").then((r) => r.json()),
    ])
    setAdmins(Array.isArray(a) ? a : [])
    setEcoles(Array.isArray(e) ? e : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setSelected(null)
    setForm({ nom: "", prenom: "", email: "", ecoleId: "" })
    setTempPass("")
    setError("")
    setModal("create")
  }

  const openEdit = (admin: Admin) => {
    setSelected(admin)
    setForm({
      nom:     admin.nom,
      prenom:  admin.prenom,
      email:   admin.email,
      ecoleId: admin.ecole?.id ?? "",
    })
    setError("")
    setModal("edit")
  }

  const closeModal = () => {
    setModal(null)
    setSelected(null)
    setTempPass("")
    setError("")
    setForm({ nom: "", prenom: "", email: "", ecoleId: "" })
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const r = await fetch("/api/admins", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(form),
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
    const r = await fetch(`/api/admins/${selected.id}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(form),
    })
    const d = await r.json()
    if (!r.ok) { setError(d.error); setSaving(false); return }
    setSaving(false)
    closeModal()
    load()
  }

  const handleDelete = async (admin: Admin) => {
    if (!confirm(`Supprimer ${admin.prenom} ${admin.nom} ? Cette action est irréversible.`)) return
    await fetch(`/api/admins/${admin.id}`, { method: "DELETE" })
    load()
  }

  const handleToggleStatut = async (admin: Admin) => {
    await fetch(`/api/admins/${admin.id}`, {
      method:  "PATCH",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ statut: !admin.statut }),
    })
    load()
  }

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
      <Loader2 size={28} color="#00a8e8" style={{ animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>
            Administrateurs
          </h1>
          <p style={{ color: "#a0b4bf", fontSize: "0.875rem" }}>
            {admins.length} admin(s) — un par école
          </p>
        </div>
        <button
          onClick={openCreate}
          style={{
            display: "flex", alignItems: "center", gap: "0.5rem",
            padding: "0.625rem 1.25rem", borderRadius: 8,
            background: "#f59e0b", border: "none",
            color: "white", fontSize: "0.875rem",
            fontWeight: 500, cursor: "pointer",
          }}
        >
          <Plus size={15} /> Nouvel admin
        </button>
      </div>

      {/* Liste */}
      {admins.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", background: "rgba(0,52,89,0.3)", borderRadius: 14, border: "1px dashed rgba(0,126,167,0.4)" }}>
          <Shield size={40} color="#a0b4bf" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "#a0b4bf" }}>Aucun administrateur</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {admins.map((admin) => (
            <div
              key={admin.id}
              style={{
                background: "rgba(0,52,89,0.5)",
                border: "1px solid rgba(0,126,167,0.3)",
                borderRadius: 12,
                padding: "1.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              {/* Infos */}
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", flex: 1 }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(245,158,11,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "#f59e0b" }}>
                    {admin.prenom[0]}{admin.nom[0]}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "white", fontWeight: 600, marginBottom: "0.2rem" }}>
                    {admin.prenom} {admin.nom}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#a0b4bf", fontSize: "0.75rem" }}>
                      <Mail size={11} />{admin.email}
                    </span>
                    {admin.ecole && (
                      <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#a0b4bf", fontSize: "0.75rem" }}>
                        <Building2 size={11} />{admin.ecole.nom} ({admin.ecole.code})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                {/* Statut toggle */}
                <button
                  onClick={() => handleToggleStatut(admin)}
                  title={admin.statut ? "Désactiver" : "Activer"}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.375rem",
                    padding: "0.375rem 0.75rem", borderRadius: 20,
                    border: "none", cursor: "pointer",
                    background: admin.statut ? "rgba(5,150,105,0.15)" : "rgba(107,114,128,0.15)",
                    color: admin.statut ? "#10b981" : "#6b7280",
                    fontSize: "0.75rem", fontWeight: 600,
                  }}
                >
                  {admin.statut
                    ? <><ToggleRight size={14} />Actif</>
                    : <><ToggleLeft size={14} />Inactif</>
                  }
                </button>

                {/* Modifier */}
                <button
                  onClick={() => openEdit(admin)}
                  style={{
                    background: "rgba(0,168,232,0.1)",
                    border: "1px solid rgba(0,168,232,0.2)",
                    borderRadius: 7, padding: "0.4rem 0.7rem",
                    cursor: "pointer", color: "#00a8e8",
                    display: "flex", alignItems: "center", gap: "0.3rem",
                    fontSize: "0.8rem",
                  }}
                >
                  <Edit2 size={13} /> Modifier
                </button>

                {/* Supprimer */}
                <button
                  onClick={() => handleDelete(admin)}
                  style={{
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: 7, padding: "0.4rem 0.7rem",
                    cursor: "pointer", color: "#ef4444",
                    display: "flex", alignItems: "center", gap: "0.3rem",
                    fontSize: "0.8rem",
                  }}
                >
                  <Trash2 size={13} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal create / edit */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#003459", border: "1px solid rgba(0,126,167,0.4)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 440 }}>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>
                {modal === "create"
                  ? tempPass ? "Admin créé !" : "Nouvel administrateur"
                  : "Modifier l'administrateur"
                }
              </h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", cursor: "pointer", color: "#a0b4bf" }}>
                <X size={18} />
              </button>
            </div>

            {/* Mot de passe temporaire après création */}
            {modal === "create" && tempPass ? (
              <div>
                <div style={{ padding: "1.25rem", borderRadius: 10, background: "rgba(5,150,105,0.1)", border: "1px solid rgba(5,150,105,0.3)", textAlign: "center", marginBottom: "1rem" }}>
                  <p style={{ color: "#10b981", fontSize: "0.875rem", marginBottom: "0.75rem" }}>Compte créé avec succès</p>
                  <p style={{ color: "#a0b4bf", fontSize: "0.8rem", marginBottom: "0.5rem" }}>Mot de passe temporaire :</p>
                  <p style={{ color: "white", fontSize: "1.25rem", fontWeight: 700, fontFamily: "monospace", letterSpacing: "0.1em" }}>{tempPass}</p>
                  <p style={{ color: "#a0b4bf", fontSize: "0.75rem", marginTop: "0.5rem" }}>
                    L`admin devra le changer à la première connexion.
                  </p>
                </div>
                <button onClick={closeModal} style={{ width: "100%", padding: "0.75rem", borderRadius: 8, border: "none", background: "#00a8e8", color: "white", cursor: "pointer", fontWeight: 600 }}>
                  Fermer
                </button>
              </div>
            ) : (
              <>
                {error && (
                  <div style={{ padding: "0.75rem", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", fontSize: "0.8rem", marginBottom: "1rem" }}>
                    {error}
                  </div>
                )}

                <form onSubmit={modal === "create" ? handleCreate : handleEdit}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    {[
                      { key: "prenom", label: "Prénom", ph: "Jean" },
                      { key: "nom",    label: "Nom",    ph: "Kamga" },
                    ].map((f) => (
                      <div key={f.key}>
                        <label style={{ display: "block", fontSize: "0.75rem", color: "#a0b4bf", marginBottom: "0.375rem" }}>{f.label} *</label>
                        <input
                          type="text"
                          value={form[f.key as keyof typeof form]}
                          onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                          placeholder={f.ph}
                          required
                          style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "rgba(0,23,31,0.5)", border: "1px solid rgba(0,126,167,0.3)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                        />
                      </div>
                    ))}
                  </div>

                  <div style={{ marginBottom: "0.75rem" }}>
                    <label style={{ display: "block", fontSize: "0.75rem", color: "#a0b4bf", marginBottom: "0.375rem" }}>Email *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="admin@jfn.cm"
                      required
                      style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "rgba(0,23,31,0.5)", border: "1px solid rgba(0,126,167,0.3)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                    />
                  </div>

                  <div style={{ marginBottom: "1.5rem" }}>
                    <label style={{ display: "block", fontSize: "0.75rem", color: "#a0b4bf", marginBottom: "0.375rem" }}>École assignée *</label>
                    <select
                      value={form.ecoleId}
                      onChange={(e) => setForm({ ...form, ecoleId: e.target.value })}
                      required
                      style={{ width: "100%", padding: "0.625rem", borderRadius: 8, background: "rgba(0,23,31,0.5)", border: "1px solid rgba(0,126,167,0.3)", color: form.ecoleId ? "white" : "#4a6572", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                    >
                      <option value="">Sélectionner une école</option>
                      {ecoles.map((e) => (
                        <option key={e.id} value={e.id}>{e.nom} ({e.code})</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      type="button"
                      onClick={closeModal}
                      style={{ flex: 1, padding: "0.625rem", borderRadius: 8, border: "1px solid rgba(0,126,167,0.3)", background: "transparent", color: "#a0b4bf", cursor: "pointer" }}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      style={{
                        flex: 1, padding: "0.625rem", borderRadius: 8, border: "none",
                        background: saving ? "rgba(245,158,11,0.5)" : "#f59e0b",
                        color: "white", cursor: saving ? "not-allowed" : "pointer",
                        fontWeight: 600, display: "flex", alignItems: "center",
                        justifyContent: "center", gap: "0.4rem",
                      }}
                    >
                      {saving
                        ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />...</>
                        : <><Check size={14} />{modal === "create" ? "Créer" : "Enregistrer"}</>
                      }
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
        select option { background: #003459; }
        input:focus, select:focus { border-color: #00a8e8 !important; }
      `}</style>
    </div>
  )
}