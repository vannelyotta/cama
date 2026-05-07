"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ArrowLeft,
  Mail,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function TwoFAPage() {
  const router = useRouter();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isSending, setIsSending] = useState(true);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Envoyer le code OTP automatiquement au chargement
  const hasSent = useRef(false);
  useEffect(() => {
  if (hasSent.current) return;
  hasSent.current = true;

  const sendOtpOnLoad = async () => {
    setIsSending(true);
    try {
      const res = await fetch("/api/send-otp", { method: "POST" });
      const data = await res.json();
      if (data.expiresAt) {
        const expiresAt = new Date(data.expiresAt);
        const remaining = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
        setSecondsLeft(remaining);
      }
    } catch (err) {
      console.error("Erreur envoi OTP", err);
      setError("Impossible d'envoyer le code. Rechargez la page.");
    } finally {
      setIsSending(false);
    }
  };
  sendOtpOnLoad();
}, []);

  // Timer
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setError("");
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
  };
  
    const ROLE_REDIRECTS: Record<string, string> = {
    SUPER_ADMIN: "/dashboard/super-admin",
    ADMIN:       "/dashboard/admin",
    ENSEIGNANT:  "/dashboard/enseignant",
    ETUDIANT:    "/dashboard/etudiant",
    JURY:        "/dashboard/jury",
  }

  const handleVerify = async () => {
    const fullCode = code.join("")
    if (fullCode.length < 6) {
      setError("Veuillez entrer les 6 chiffres du code")
      return
    }
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ code: fullCode }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Code incorrect")
        setCode(["","","","","",""])
        inputRefs.current[0]?.focus()
        setLoading(false)
        return
      }
      setSuccess(true)
      const redirect = ROLE_REDIRECTS[data.role] ?? "/dashboard"
      setTimeout(() => router.push(redirect), 1500)
    } catch {
      setError("Erreur reseau. Verifiez votre connexion.")
      setLoading(false)
    }
}


  const handleResend = async () => {
    if (secondsLeft > 0) return;
    setResending(true);
    try {
      const res = await fetch("/api/send-otp", { method: "POST" });
      const data = await res.json();
      if (data.expiresAt) {
        const expiresAt = new Date(data.expiresAt);
        const remaining = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
        setSecondsLeft(remaining);
      }
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch {
      setError("Impossible d'envoyer le code. Réessayez.");
    } finally {
      setResending(false);
    }
  };

  if (isSending) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#00171f" }}>
        <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: "#00a8e8" }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#00171f", padding: "1.5rem" }}>
      <div style={{ width: "100%", maxWidth: "420px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2.5rem" }}>
          <div style={{ width: "2.25rem", height: "2.25rem", borderRadius: "0.6rem", background: "#00a8e8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GraduationCap size={18} color="white" />
          </div>
          <span style={{ fontSize: "1.25rem", fontWeight: 700, color: "white" }}>CAMA</span>
        </div>

        <div style={{ background: "rgba(0,52,89,0.3)", border: "1px solid rgba(0,126,167,0.25)", borderRadius: "1.25rem", padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
            <div style={{ width: "4rem", height: "4rem", borderRadius: "50%", background: "rgba(0,168,232,0.12)", border: "1px solid rgba(0,168,232,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {success ? <CheckCircle2 size={28} color="#00a8e8" /> : <Mail size={28} color="#00a8e8" />}
            </div>
          </div>

          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", textAlign: "center", marginBottom: "0.5rem" }}>
            {success ? "Code vérifié !" : "Vérification 2FA"}
          </h2>
          <p style={{ fontSize: "0.875rem", color: "#a0b4bf", textAlign: "center", marginBottom: "2rem" }}>
            {success ? "Redirection en cours..." : "Un code à 6 chiffres a été envoyé à votre adresse email"}
          </p>

          {!success && (
            <>
              {error && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1rem", borderRadius: "0.75rem", marginBottom: "1.5rem", background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.3)" }}>
                  <AlertCircle size={15} color="#ef4444" />
                  <span style={{ fontSize: "0.8rem", color: "#ef4444" }}>{error}</span>
                </div>
              )}

              <div style={{ display: "flex", gap: "0.625rem", justifyContent: "center", marginBottom: "1.5rem" }}>
                {code.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onPaste={i === 0 ? handlePaste : undefined}
                    style={{
                      width: "3rem",
                      height: "3.5rem",
                      textAlign: "center",
                      fontSize: "1.5rem",
                      fontWeight: 700,
                      borderRadius: "0.75rem",
                      outline: "none",
                      background: digit ? "rgba(0,168,232,0.15)" : "rgba(0,52,89,0.5)",
                      border: digit ? "2px solid #00a8e8" : "1px solid rgba(0,126,167,0.35)",
                      color: "white",
                    }}
                  />
                ))}
              </div>

              <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                {secondsLeft > 0 ? (
                  <p style={{ fontSize: "0.875rem", color: "#a0b4bf" }}>
                    Code expire dans{" "}
                    <span style={{ color: secondsLeft < 30 ? "#f59e0b" : "#00a8e8", fontWeight: 600 }}>
                      {formatTime(secondsLeft)}
                    </span>
                  </p>
                ) : (
                  <p style={{ fontSize: "0.875rem", color: "#ef4444" }}>Code expiré</p>
                )}
              </div>

              <button
                onClick={handleVerify}
                disabled={loading || code.join("").length < 6 || secondsLeft === 0}
                style={{
                  width: "100%",
                  padding: "0.875rem",
                  borderRadius: "0.75rem",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  border: "none",
                  cursor: loading || code.join("").length < 6 || secondsLeft === 0 ? "not-allowed" : "pointer",
                  background: code.join("").length < 6 || secondsLeft === 0 ? "rgba(0,168,232,0.3)" : "#00a8e8",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  marginBottom: "1rem",
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} />
                    Vérification...
                  </>
                ) : "Vérifier le code"}
              </button>

              <button
                onClick={handleResend}
                disabled={secondsLeft > 0 || resending}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "0.75rem",
                  fontWeight: 500,
                  fontSize: "0.875rem",
                  border: "1px solid rgba(0,126,167,0.3)",
                  cursor: secondsLeft > 0 ? "not-allowed" : "pointer",
                  background: "transparent",
                  color: secondsLeft > 0 ? "#4a6572" : "#00a8e8",
                }}
              >
                {resending ? "Envoi en cours..." : "Renvoyer le code"}
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => router.push("/login")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginTop: "1.5rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#a0b4bf",
            fontSize: "0.875rem",
          }}
        >
          <ArrowLeft size={15} />
          Retour à la connexion
        </button>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input:focus {
          border: 2px solid #00a8e8 !important;
          box-shadow: 0 0 0 3px rgba(0,168,232,0.15);
        }
      `}</style>
    </div>
  );
}