"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirm) { setError("Şifreler eşleşmiyor"); return; }
    if (newPassword.length < 6) { setError("Şifre en az 6 karakter olmalı"); return; }
    setLoading(true);
    setError("");
    try {
      await authApi.resetPassword(email, newPassword);
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || "İşlem başarısız");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold" style={{ fontFamily: "Syne, sans-serif" }}>
            Exam<span className="text-[#7c6aff]">AI</span>
          </h1>
          <p className="text-[#8b8aa8] text-sm mt-2">Şifre Sıfırlama</p>
        </div>

        <div className="card">
          {success ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-3">✓</div>
              <p className="text-[#4fffb0] font-medium mb-2">Şifre güncellendi!</p>
              <p className="text-[#8b8aa8] text-sm mb-4">Yeni şifrenizle giriş yapabilirsiniz.</p>
              <button className="btn-primary w-full" onClick={() => router.push("/auth/login")}>
                Giriş Yap
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Kayıtlı E-posta</label>
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@universite.edu.tr"
                  required
                />
              </div>
              <div>
                <label className="label">Yeni Şifre</label>
                <input
                  className="input"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <div>
                <label className="label">Yeni Şifre (Tekrar)</label>
                <input
                  className="input"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              {error && <p className="text-red-400 text-xs">{error}</p>}
              <button className="btn-primary w-full" type="submit" disabled={loading}>
                {loading ? "Güncelleniyor..." : "Şifreyi Güncelle"}
              </button>
            </form>
          )}

          <div className="mt-4 text-center">
            <a href="/auth/login" className="text-[#7c6aff] text-xs hover:underline">
              ← Giriş sayfasına dön
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
