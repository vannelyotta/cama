"use client";

import { useEffect, useState } from "react";
import { Building2, Plus, Trash2, Edit2, X, Check, Loader2} from "lucide-react";

interface Ecole {
    id: string
    nom: string
    code: string
    cycles: { id: string }[]
    users: { id: string; nom: string; prenom: string }[]
}

export default function EcolesPage(){
    const [ecoles, setEcoles] = useState<Ecole[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [form, setForm] = useState({ nom: "", code: ""})

    const load = async () => {
        const r = await fetch("/api/ecoles")
        const d = await r.json()
        setEcoles(Array.isArray(d) ? d : [])
        setLoading(false)
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { load() }, [])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError("")
        const r = await fetch("/api/ecoles", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify(form),
        })
        const d = await r.json()
        if (!r.ok) { setError(d.error); setSaving(false); return}
        setShowModal(false)
        setForm({ nom:"", code: ""})
        setSaving(false)
        load()
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Supprimer cette école ? Cette action est irréversible.")) return 
        await fetch(`/api/ecoles/${id}`, { method: "DELETE" })
        load()
    }

    const COLORS = ["#03adf0", "#047094", "#f59e0b"]

    if (loading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", paddingTop: "4rem" }}>
                <Loader2 size={28} color="#00a8e8" style={{ animation: "spin 1s linear infinite" }} />
                <style>{`@keyframes spin {to { transform: rotate(360deg);}}`}</style>
            </div>
        )
    }

    return (
        <div>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
                <div >
                    <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>
                        Écoles
                    </h1>
                    <p style={{ color: "#a0b4bf", fontSize: "0.875rem" }}>
                        {ecoles.length}/3 écoles enregistrées
                    </p>
                </div>
                {ecoles.length < 3 && (
                    <button 
                        onClick={() => setShowModal(true)}
                        style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.625rem 1.25rem",
                        borderRadius: 8,
                        background: "#00a8e8",
                        border: "none",
                        color: "white",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        cursor: "pointer",
                        }}
                    >
                        <Plus size={16} />
                        Nouvelle école
                    </button>
                )}
            </div>

            {/* Liste */}
            {ecoles.length === 0 ? (
                <div style={{ textAlign: "center", padding: "4rem", background: "rgba(0,52,89,0.3)", borderRadius: 14, border: "1px dashed rgba(0,126,167,0.4)" }}>
                    <Building2 size={48} color="#a0b4bf" style={{ margin: "0 auto 1rem" }} />
                    <p style={{ color: "#a0b4bf" }}>Aucune école enregistrée</p>
                    <button 
                        onClick={() => setShowModal(true)}
                        style={{ marginTop: "1rem", padding: "0.625rem 1.25rem", borderRadius: 8, background: "#00a8e8", border: "none", color: "white", cursor: "pointer" }}
                    >
                        Créer la première école
                    </button>
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.25rem" }}>
                    {ecoles.map((ecole, i) => (
                        <div 
                            key={ecole.id}
                            style={{
                            background: "rgba(0,52,89,0.5)",
                            border: "1px solid rgba(0,126,167,0.3)",
                            borderRadius: 14,
                            padding: "1.5rem",
                            position: "relative",
                            overflow: "hidden",
                            }}
                        >
                            {/* Bande couleur en haut */}

                            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: COLORS[i] }} />
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${COLORS[i]}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <Building2 size={22} color={COLORS[i]} />
                                </div>
                                <div style={{ display: "flex", gap: "0.5rem" }}>
                                    <button
                                      onClick={() => handleDelete(ecole.id)}
                                      style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 6, padding: "0.375rem", cursor: "pointer", color: "#ef4444"}}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "white", marginBottom: "0.25rem" }}>
                                {ecole.nom}
                            </h3>
                            <span style={{ display: "inline-block", padding: "0.2rem 0.6rem", borderRadius: 4, background: `${COLORS[i]}20`, color: COLORS[i], fontSize: "0.75rem", fontWeight: 600, marginBottom: "1rem" }}>
                                {ecole.code}
                            </span>

                            <div style={{ display: "flex", gap: "1rem" }}>
                                <div>
                                    <p style={{ fontSize: "0.7rem", color: "#a0b4bf" }}>Cycles</p>
                                    <p style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>{ecole.cycles?.length ?? 0}</p>

                                </div>
                                <div>
                                    <p style={{ fontSize: "0.7rem", color: "#a0b4bf" }}>Admin</p>
                                    <p style={{ fontSize: "0.85rem", fontWeight: 500, color: ecole.users?.length ? "white" : "#a0b4bf" }}>
                                        {ecole.users?.length ? `${ecole.users[0].prenom} ${ecole.users[0].nom}` : "Non assigné"}
                                    </p>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}

        {/* Modal création */}

        {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#003459", border: "1px solid rgba(0,126,167,0.4)", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 440 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>Nouvelle école</h2>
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
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#a0b4bf", fontWeight: 500, marginBottom: "0.4rem" }}>
                  Nom de l`école *
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  placeholder="Ex : École du Numérique et ..."
                  required
                  style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: 8, background: "rgba(0,23,31,0.5)", border: "1px solid rgba(0,126,167,0.35)", color: "white", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", color: "#a0b4bf", fontWeight: 500, marginBottom: "0.4rem" }}>
                  Code (court et unique) *
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="Ex : ENI"
                  required
                  maxLength={10}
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
                  style={{ flex: 1, padding: "0.75rem", borderRadius: 8, border: "none", background: saving ? "rgba(0,168,232,0.5)" : "#00a8e8", color: "white", cursor: saving ? "not-allowed" : "pointer", fontSize: "0.875rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                >
                  {saving ? <><Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> Création...</> : <><Check size={15} /> Créer</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } input::placeholder { color: #4a6572; } input:focus { border-color: #00a8e8 !important; box-shadow: 0 0 0 3px rgba(0,168,232,0.1); }`}</style>
    </div>
  )
}