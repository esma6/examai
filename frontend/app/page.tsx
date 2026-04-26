"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";

export default function Home() {
  const { user, init } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    init();
    const u = useAuthStore.getState().user;
    if (!u) {
      router.replace("/auth/login");
    } else if (u.role === "teacher") {
      router.replace("/teacher");
    } else {
      router.replace("/student");
    }
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-[#8b8aa8] text-sm">Yönlendiriliyor...</div>
    </div>
  );
}
