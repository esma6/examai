"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { examApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import Navbar from "@/components/Navbar";

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [exams, setExams] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    if (user.role === "teacher") { router.push("/teacher"); return; }
    Promise.all([examApi.publishedExams(), examApi.mySubmissions()])
      .then(([e, s]) => { setExams(e.data); setSubmissions(s.data); })
      .finally(() => setLoading(false));
  }, [user]);

  function alreadySubmitted(examId: number) {
    return submissions.find((s) => s.exam_id === examId);
  }

  function letterColor(g: string) {
    if (g === "AA") return "text-[#4fffb0]";
    if (g === "BA" || g === "BB") return "text-[#7c6aff]";
    if (g === "CB" || g === "CC") return "text-amber-400";
    return "text-red-400";
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h2 className="text-xl font-bold mb-6" style={{ fontFamily: "Syne, sans-serif" }}>Mevcut Sınavlar</h2>

        {loading ? (
          <p className="text-[#8b8aa8] text-sm">Yükleniyor...</p>
        ) : exams.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-[#8b8aa8]">Henüz yayınlanmış sınav yok.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {exams.map((exam) => {
              const sub = alreadySubmitted(exam.id);
              return (
                <div key={exam.id} className="card flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{exam.title}</h3>
                    <p className="text-[#8b8aa8] text-xs mt-0.5">
                      {exam.questions?.length || 0} soru · Geçme: %{exam.passing_score}
                    </p>
                    {exam.description && (
                      <p className="text-[#8b8aa8] text-xs mt-1 truncate">{exam.description}</p>
                    )}
                  </div>
                  {sub ? (
                    <div className="text-right flex-shrink-0">
                      <p className={`text-xl font-bold ${letterColor(sub.letter_grade)}`} style={{ fontFamily: "Syne, sans-serif" }}>
                        {sub.letter_grade}
                      </p>
                      <p className="text-xs text-[#8b8aa8]">%{Math.round(sub.percentage)}</p>
                      <p className={`text-xs ${sub.passed ? "text-[#4fffb0]" : "text-red-400"}`}>
                        {sub.passed ? "Geçti" : "Kaldı"}
                      </p>
                    </div>
                  ) : (
                    <button
                      className="btn-primary flex-shrink-0"
                      onClick={() => router.push(`/student/exam/${exam.id}`)}
                    >
                      Sınava Gir
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
