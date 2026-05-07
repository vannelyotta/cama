"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeOff, Loader2, GraduationCap, AlertCircle, Wifi } from "lucide-react"

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Minimum 6 caracteres"),
})

type LoginForm = z.infer<typeof loginSchema>

const ROLES = [
  { label: "Super Admin", color: "#dc2626" },
  { label: "Admin",       color: "#007ea7" },
  { label: "Enseignant",  color: "#059669" },
  { label: "Etudiant",    color: "#00a8e8" },
  { label: "Jury",        color: "#f59e0b" },
]

const STATS = [
  { val: "3",    label: "Ecoles" },
  { val: "340+", label: "Etudiants" },
  { val: "2FA",  label: "Securise" },
]

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError]               = useState("")
  const [loading, setLoading]           = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", {
        email:    data.email,
        password: data.password,
        redirect: false,
      })
      if (result?.error) {
        setError("Email ou mot de passe incorrect")
        setLoading(false)
        return
      }
      router.push("/2fa")
    } catch {
      setError("Une erreur est survenue. Verifiez votre connexion.")
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#00171f",
      }}
    >
      {/* ── Panneau gauche branding ── */}
      <div
        style={{
          display: "none",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "50%",
          padding: "3rem",
          background: "linear-gradient(160deg, #003459 0%, #00171f 100%)",
          borderRight: "1px solid rgba(0,126,167,0.2)",
        }}
        className="lg-panel"
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "2.5rem",
              height: "2.5rem",
              borderRadius: "0.75rem",
              background: "#00a8e8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GraduationCap size={20} color="white" />
          </div>
          <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "white" }}>
            CAMA
          </span>
        </div>

        {/* Texte central */}
        <div>
          <h1
            style={{
              fontSize: "2.25rem",
              fontWeight: 700,
              lineHeight: 1.2,
              color: "white",
              marginBottom: "1rem",
            }}
          >
            Plateforme Académique
            <br />
            <span style={{ color: "#00a8e8" }}>de nouvelle generation</span>
          </h1>
          <p style={{ color: "#a0b4bf", lineHeight: 1.6 }}>
            Gerez votre parcours académique, accedez à vos cours et
            suivez vos resultats en toute simplicité.
          </p>

          {/* Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1rem",
              marginTop: "2.5rem",
            }}
          >
            {STATS.map((s) => (
              <div
                key={s.label}
                style={{
                  borderRadius: "0.75rem",
                  padding: "1rem",
                  textAlign: "center",
                  background: "rgba(0,168,232,0.08)",
                  border: "1px solid rgba(0,168,232,0.2)",
                }}
              >
                <div
                  style={{
                    fontSize: "1.75rem",
                    fontWeight: 700,
                    color: "#00a8e8",
                  }}
                >
                  {s.val}
                </div>
                <div style={{ fontSize: "0.8rem", color: "#a0b4bf", marginTop: "0.25rem" }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: "0.8rem", color: "#a0b4bf" }}>
          &copy; 2025 JFN HUI - JACKY FELLY NAFACK HUI
        </p>
      </div>

      {/* ── Panneau droit formulaire ── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
        }}
      >
        <div style={{ width: "100%", maxWidth: "420px" }}>

          {/* Logo (visible sur mobile) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                width: "2.25rem",
                height: "2.25rem",
                borderRadius: "0.6rem",
                background: "#00a8e8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GraduationCap size={18} color="white" />
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>
              CAMA
            </span>
          </div>

          {/* Header */}
          <div style={{ marginBottom: "2rem" }}>
            <h2
              style={{
                fontSize: "1.875rem",
                fontWeight: 700,
                color: "white",
                marginBottom: "0.5rem",
              }}
            >
              Login
            </h2>
            <p style={{ color: "#a0b4bf" }}>Accedez à votre espace académique</p>
          </div>

          {/* Erreur */}
          {error && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.875rem 1rem",
                borderRadius: "0.75rem",
                marginBottom: "1.5rem",
                background: "rgba(220,38,38,0.1)",
                border: "1px solid rgba(220,38,38,0.3)",
              }}
            >
              <AlertCircle size={16} color="#ef4444" />
              <span style={{ fontSize: "0.875rem", color: "#ef4444" }}>{error}</span>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit(onSubmit)}>

            {/* Email */}
            <div style={{ marginBottom: "1.25rem" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "#a0b4bf",
                  marginBottom: "0.5rem",
                }}
              >
                Adresse email
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="votre@email.cm"
                autoComplete="email"
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  borderRadius: "0.75rem",
                  fontSize: "0.875rem",
                  outline: "none",
                  background: "rgba(0,52,89,0.4)",
                  border: errors.email
                    ? "1px solid rgba(220,38,38,0.6)"
                    : "1px solid rgba(0,126,167,0.35)",
                  color: "white",
                  boxSizing: "border-box",
                }}
              />
              {errors.email && (
                <p style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "0.25rem" }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Mot de passe */}
            <div style={{ marginBottom: "1.5rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <label
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "#a0b4bf",
                  }}
                >
                  Mot de passe
                </label>
                <a
                  href="/forgot-password"
                  style={{
                    fontSize: "0.75rem",
                    color: "#00a8e8",
                    textDecoration: "none",
                  }}
                >
                  Mot de passe oublié ?
                </a>
              </div>
              <div style={{ position: "relative" }}>
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{
                    width: "100%",
                    padding: "0.75rem 3rem 0.75rem 1rem",
                    borderRadius: "0.75rem",
                    fontSize: "0.875rem",
                    outline: "none",
                    background: "rgba(0,52,89,0.4)",
                    border: errors.password
                      ? "1px solid rgba(220,38,38,0.6)"
                      : "1px solid rgba(0,126,167,0.35)",
                    color: "white",
                    boxSizing: "border-box",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "0.875rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#a0b4bf",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "0.25rem" }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Bouton submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "0.875rem",
                borderRadius: "0.75rem",
                fontWeight: 600,
                fontSize: "0.9rem",
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                background: loading ? "rgba(0,168,232,0.5)" : "#00a8e8",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                transition: "background 0.2s",
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          {/* Roles */}
          <div style={{ marginTop: "2rem" }}>
            <p
              style={{
                fontSize: "0.75rem",
                textAlign: "center",
                color: "#a0b4bf",
                marginBottom: "0.75rem",
              }}
            >
              Rôles disponibles sur cette plateforme
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                justifyContent: "center",
              }}
            >
              {ROLES.map((r) => (
                <span
                  key={r.label}
                  style={{
                    padding: "0.25rem 0.75rem",
                    borderRadius: "9999px",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    background: `${r.color}20`,
                    border: `1px solid ${r.color}50`,
                    color: r.color,
                  }}
                >
                  {r.label}
                </span>
              ))}
            </div>
          </div>

          {/* Indicateur bas debit */}
          <div
            style={{
              marginTop: "1.5rem",
              display: "flex",
              alignItems: "center",
              gap: "0.625rem",
              padding: "0.75rem 1rem",
              borderRadius: "0.75rem",
              background: "rgba(0,126,167,0.08)",
              border: "1px solid rgba(0,126,167,0.2)",
            }}
          >
            <Wifi size={15} color="#00a8e8" />
            <p style={{ fontSize: "0.75rem", color: "#a0b4bf", lineHeight: 1.4 }}>
              Optimisé pour les connexions instables
            </p>
          </div>

        </div>
      </div>

      {/* Style responsive panneau gauche */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @media (min-width: 1024px) {
          .lg-panel { display: flex !important; }
        }
        input::placeholder { color: #4a6572; }
        input:focus {
          border-color: #00a8e8 !important;
          box-shadow: 0 0 0 3px rgba(0,168,232,0.12);
        }
      `}</style>
    </div>
  )
}
