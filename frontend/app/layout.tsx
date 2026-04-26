"use client";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const init = useAuthStore((s) => s.init);
  useEffect(() => { init(); }, []);
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
