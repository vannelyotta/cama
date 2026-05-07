"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { KeyRound, Eye, EyeOff, Check, Loader2, AlertCircle, ShieldAlert } from "lucide-react"

export default function ForcePasswordPage() {
  const router            = useRouter()
  const { update }        = useSession()
  const [form, setForm]   = useState({ newPassword: "", confirmPassword: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState("")
  const [show, setShow]       = useState({ new: false, confirm: false })

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  if (form.newPassword !== form.confirmPassword) {
    setError("Les mots de passe ne correspondent pas")
    return
  }
  if (form.newPassword.length < 6) {
    setError("Minimum 6 caractères requis")
    return
  }

  setLoading(true)
  setError("")

  const r = await fetch("/api/auth/force-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newPassword: form.newPassword }),
  })

  const d = await r.json()

  if (!r.ok) {
    setError(d.error)
    setLoading(false)
    return
  }

  //Déconnecter l'utilisateur pour forcer le rechargement complet
  const { signOut } = await import("next-auth/react")
  await signOut({ redirect: false })
  
  //Rediriger vers la page de connexion
  window.location.href = "/login"
}

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        padding: "1.5rem",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Alerte sécurité */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "0.875rem",
            padding: "1rem 1.25rem",
            borderRadius: 12,
            background: "rgba(245,158,11,0.1)",
            border: "1px solid rgba(245,158,11,0.3)",
            marginBottom: "2rem",
          }}
        >
          <ShieldAlert size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ color: "#f59e0b", fontWeight: 600, fontSize: "0.875rem", marginBottom: "0.25rem" }}>
              Changement de mot de passe requis
            </p>
            <p style={{ color: "#92400e", fontSize: "0.8rem", lineHeight: 1.5 }}>
              Pour des raisons de sécurité, vous devez changer votre mot de passe temporaire avant d`accéder à la plateforme.
            </p>
          </div>
        </div>

        {/* Card */}
        <div
          style={{
            background: "#1e293b",
            border: "1px solid rgba(59,130,246,0.15)",
            borderRadius: 16,
            padding: "2rem",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.75rem" }}>
            <div
              style={{
                width: 40, height: 40, borderRadius: 10,
                background: "rgba(59,130,246,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <KeyRound size={20} color="#3b82f6" />
            </div>
            <div>
              <h1 style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>
                Nouveau mot de passe
              </h1>
              <p style={{ fontSize: "0.75rem", color: "#64748b" }}>
                Choisissez un mot de passe personnel et sécurisé
              </p>
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <div
              style={{
                display: "flex", alignItems: "center", gap: "0.75rem",
                padding: "0.75rem 1rem", borderRadius: 8,
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.3)",
                marginBottom: "1.25rem",
              }}
            >
              <AlertCircle size={15} color="#ef4444" />
              <span style={{ color: "#ef4444", fontSize: "0.8rem" }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Nouveau mot de passe */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.4rem" }}>
                Nouveau mot de passe *
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={show.new ? "text" : "password"}
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                  placeholder="Minimum 6 caractères"
                  required
                  style={{
                    width: "100%", padding: "0.75rem 3rem 0.75rem 0.875rem",
                    borderRadius: 8, background: "#0f172a",
                    border: "1px solid rgba(59,130,246,0.2)",
                    color: "white", fontSize: "0.875rem",
                    outline: "none", boxSizing: "border-box",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShow({ ...show, new: !show.new })}
                  style={{ position: "absolute", right: "0.875rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
                >
                  {show.new ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Indicateur de force */}
              {form.newPassword && (
                <div style={{ marginTop: "0.5rem" }}>
                  <div style={{ display: "flex", gap: "0.25rem", marginBottom: "0.25rem" }}>
                    {[1, 2, 3, 4].map((i) => {
                      const strength = form.newPassword.length >= 6
                        ? form.newPassword.length >= 10
                          ? form.newPassword.match(/[A-Z]/) && form.newPassword.match(/[0-9]/)
                            ? 4 : 3
                          : 2
                        : 1
                      return (
                        <div
                          key={i}
                          style={{
                            flex: 1, height: 3, borderRadius: 2,
                            background: i <= strength
                              ? strength === 1 ? "#ef4444"
                              : strength === 2 ? "#f59e0b"
                              : strength === 3 ? "#3b82f6"
                              : "#10b981"
                              : "rgba(255,255,255,0.1)",
                            transition: "background 0.2s",
                          }}
                        />
                      )
                    })}
                  </div>
                  <p style={{ fontSize: "0.7rem", color: "#64748b" }}>
                    {form.newPassword.length < 6 ? "Trop court"
                      : form.newPassword.length < 10 ? "Faible"
                      : form.newPassword.match(/[A-Z]/) && form.newPassword.match(/[0-9]/) ? "Fort"
                      : "Moyen"}
                  </p>
                </div>
              )}
            </div>

            {/* Confirmer */}
            <div style={{ marginBottom: "1.75rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, marginBottom: "0.4rem" }}>
                Confirmer le mot de passe *
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={show.confirm ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Répétez le mot de passe"
                  required
                  style={{
                    width: "100%", padding: "0.75rem 3rem 0.75rem 0.875rem",
                    borderRadius: 8, background: "#0f172a",
                    border: form.confirmPassword
                      ? form.confirmPassword === form.newPassword
                        ? "1px solid rgba(16,185,129,0.4)"
                        : "1px solid rgba(239,68,68,0.4)"
                      : "1px solid rgba(59,130,246,0.2)",
                    color: "white", fontSize: "0.875rem",
                    outline: "none", boxSizing: "border-box",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShow({ ...show, confirm: !show.confirm })}
                  style={{ position: "absolute", right: "0.875rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
                >
                  {show.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                {form.confirmPassword && form.confirmPassword === form.newPassword && (
                  <Check size={15} color="#10b981" style={{ position: "absolute", right: "2.5rem", top: "50%", transform: "translateY(-50%)" }} />
                )}
              </div>
            </div>

            {/* Bouton */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "0.875rem",
                borderRadius: 8, border: "none",
                background: loading ? "rgba(59,130,246,0.5)" : "#3b82f6",
                color: "white", cursor: loading ? "not-allowed" : "pointer",
                fontWeight: 600, fontSize: "0.9rem",
                display: "flex", alignItems: "center",
                justifyContent: "center", gap: "0.5rem",
              }}
            >
              {loading
                ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} />Enregistrement...</>
                : <><Check size={17} />Définir mon mot de passe</>
              }
            </button>
          </form>
        </div>

        {/* Conseils */}
        <div
          style={{
            marginTop: "1.25rem",
            padding: "1rem 1.25rem",
            borderRadius: 10,
            background: "rgba(59,130,246,0.05)",
            border: "1px solid rgba(59,130,246,0.1)",
          }}
        >
          <p style={{ color: "#64748b", fontSize: "0.75rem", marginBottom: "0.5rem", fontWeight: 500 }}>
            Conseils pour un bon mot de passe :
          </p>
          {[
            "Au moins 8 caractères",
            "Mélanger majuscules et minuscules",
            "Inclure des chiffres",
            "Ne pas réutiliser un ancien mot de passe",
          ].map((tip) => (
            <div key={tip} style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
              <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#3b82f6", flexShrink: 0 }} />
              <p style={{ color: "#64748b", fontSize: "0.75rem" }}>{tip}</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input:focus { border-color: #3b82f6 !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
        input::placeholder { color: #475569; }
      `}</style>
    </div>
  )
}