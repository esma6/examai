"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authApi.register(form);
      router.push("/auth/login");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Kayıt başarısız");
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
          <p className="text-[#8b8aa8] text-sm mt-2">Yeni hesap oluşturun</p>
        </div>

        <div className="card">
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="label">Ad Soyad</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Adınız Soyadınız" required />
            </div>
            <div>
              <label className="label">E-posta</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ornek@universite.edu.tr" required />
            </div>
            <div>
              <label className="label">Şifre</label>
              <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required />
            </div>
            <div>
              <label className="label">Rol</label>
              <select
                className="input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="student">Öğrenci</option>
                <option value="teacher">Öğretmen</option>
              </select>
            </div>
            {error && <p className="text-red-400 text-xs">{error}</p>}
            <button className="btn-primary w-full" type="submit" disabled={loading}>
              {loading ? "Kayıt yapılıyor..." : "Kayıt Ol"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <span className="text-[#8b8aa8] text-xs">Hesabınız var mı? </span>
            <a href="/auth/login" className="text-[#7c6aff] text-xs hover:underline">Giriş Yap</a>
          </div>
        </div>
      </div>
    </div>
  );
}
