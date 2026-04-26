"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authApi.login(email, password);
      const { access_token, user } = res.data;
      setAuth(user, access_token);
      router.push(user.role === "teacher" ? "/teacher" : "/student");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Giriş başarısız");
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
          <p className="text-[#8b8aa8] text-sm mt-2">Hesabınıza giriş yapın</p>
        </div>

        <div className="card">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">E-posta</label>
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
              <label className="label">Şifre</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {error && <p className="text-red-400 text-xs">{error}</p>}
            <button className="btn-primary w-full" type="submit" disabled={loading}>
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <a href="/auth/forgot-password" className="text-[#8b8aa8] text-xs hover:text-[#7c6aff] transition-colors">
              Şifremi Unuttum
            </a>
          </div>

          <div className="mt-3 text-center">
            <span className="text-[#8b8aa8] text-xs">Hesabınız yok mu? </span>
            <a href="/auth/register" className="text-[#7c6aff] text-xs hover:underline">
              Kayıt Ol
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}