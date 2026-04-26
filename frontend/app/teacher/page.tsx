"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { examApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import Navbar from "@/components/Navbar";

export default function TeacherDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    if (user.role !== "teacher") { router.push("/student"); return; }
    fetchExams();
  }, [user]);

  async function fetchExams() {
    try {
      const res = await examApi.myExams();
      setExams(res.data);
    } finally {
      setLoading(false);
    }
  }

  async function togglePublish(id: number) {
    await examApi.publish(id);
    fetchExams();
  }

  async function deleteExam(id: number) {
    if (!confirm("Bu sınavı silmek istediğinize emin misiniz?")) return;
    await examApi.delete(id);
    fetchExams();
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold" style={{ fontFamily: "Syne, sans-serif" }}>Sınavlarım</h2>
            <p className="text-[#8b8aa8] text-sm mt-1">{exams.length} sınav oluşturuldu</p>
          </div>
          <button className="btn-primary" onClick={() => router.push("/teacher/create")}>
            + Yeni Sınav
          </button>
        </div>

        {loading ? (
          <p className="text-[#8b8aa8] text-sm">Yükleniyor...</p>
        ) : exams.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-[#8b8aa8] mb-4">Henüz sınav oluşturmadınız.</p>
            <button className="btn-primary" onClick={() => router.push("/teacher/create")}>
              İlk Sınavı Oluştur
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {exams.map((exam) => (
              <div key={exam.id} className="card flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium truncate">{exam.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${
                      exam.is_published
                        ? "text-[#4fffb0] border-[#4fffb0]/30 bg-[#4fffb0]/10"
                        : "text-[#8b8aa8] border-[#2a2a38]"
                    }`}>
                      {exam.is_published ? "Yayında" : "Taslak"}
                    </span>
                  </div>
                  <p className="text-[#8b8aa8] text-xs">
                    {exam.questions?.length || 0} soru · Geçme: %{exam.passing_score}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    className="text-xs text-[#8b8aa8] hover:text-[#7c6aff] border border-[#2a2a38] px-3 py-1.5 rounded-lg transition-colors"
                    onClick={() => router.push(`/teacher/submissions/${exam.id}`)}
                  >
                    Sonuçlar
                  </button>
                  <button
                    className="text-xs text-[#8b8aa8] hover:text-[#4fffb0] border border-[#2a2a38] px-3 py-1.5 rounded-lg transition-colors"
                    onClick={() => togglePublish(exam.id)}
                  >
                    {exam.is_published ? "Gizle" : "Yayınla"}
                  </button>
                  <button
                    className="text-xs text-[#8b8aa8] hover:text-red-400 border border-[#2a2a38] px-3 py-1.5 rounded-lg transition-colors"
                    onClick={() => deleteExam(exam.id)}
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
