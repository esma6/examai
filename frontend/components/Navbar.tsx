"use client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/auth/login");
  }

  return (
    <nav className="border-b border-[#2a2a38] px-6 py-4 flex items-center justify-between">
      <a href={user?.role === "teacher" ? "/teacher" : "/student"}>
        <span className="text-lg font-bold" style={{ fontFamily: "Syne, sans-serif" }}>
          Exam<span className="text-[#7c6aff]">AI</span>
        </span>
      </a>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">{user?.name}</p>
          <p className="text-xs text-[#8b8aa8]">
            {user?.role === "teacher" ? "Öğretmen" : "Öğrenci"}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs text-[#8b8aa8] hover:text-red-400 transition-colors border border-[#2a2a38] px-3 py-1.5 rounded-lg"
        >
          Çıkış
        </button>
      </div>
    </nav>
  );
}
