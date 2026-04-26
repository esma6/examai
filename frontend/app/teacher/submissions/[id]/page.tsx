"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { examApi } from "@/lib/api";
import Navbar from "@/components/Navbar";

function letterColor(grade: string) {
  if (grade === "AA") return "text-[#4fffb0]";
  if (grade === "BA" || grade === "BB") return "text-[#7c6aff]";
  if (grade === "CB" || grade === "CC") return "text-amber-400";
  return "text-red-400";
}

export default function SubmissionsPage() {
  const router = useRouter();
  const params = useParams();
  const examId = Number(params.id);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    examApi.getSubmissions(examId)
      .then((res) => setSubmissions(res.data))
      .finally(() => setLoading(false));
  }, []);

  const avg = submissions.length
    ? Math.round(submissions.reduce((s, r) => s + r.percentage, 0) / submissions.length)
    : 0;
  const passed = submissions.filter((s) => s.passed).length;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-[#8b8aa8] text-sm">← Geri</button>
          <h2 className="text-xl font-bold" style={{ fontFamily: "Syne, sans-serif" }}>Sınav Sonuçları</h2>
        </div>

        {/* Özet */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Toplam Öğrenci", val: submissions.length },
            { label: "Ortalama", val: `%${avg}` },
            { label: "Geçen", val: `${passed}/${submissions.length}` },
          ].map((s) => (
            <div key={s.label} className="card text-center">
              <p className="text-2xl font-bold" style={{ fontFamily: "Syne, sans-serif" }}>{s.val}</p>
              <p className="text-xs text-[#8b8aa8] mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {loading ? (
          <p className="text-[#8b8aa8] text-sm">Yükleniyor...</p>
        ) : submissions.length === 0 ? (
          <div className="card text-center py-10">
            <p className="text-[#8b8aa8]">Henüz hiç öğrenci bu sınavı çözmemiş.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="card flex items-center justify-between cursor-pointer hover:border-[#7c6aff]/40 transition-colors"
                onClick={() => setSelected(selected?.id === sub.id ? null : sub)}
              >
                <div>
                  <p className="font-medium text-sm">Öğrenci #{sub.student_id}</p>
                  <p className="text-xs text-[#8b8aa8]">{sub.total_score}/{sub.max_score} puan</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-2xl font-bold ${letterColor(sub.letter_grade)}`} style={{ fontFamily: "Syne, sans-serif" }}>
                    {sub.letter_grade}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${sub.passed ? "text-[#4fffb0] border-[#4fffb0]/30" : "text-red-400 border-red-400/30"}`}>
                    {sub.passed ? "Geçti" : "Kaldı"}
                  </span>
                  <span className="text-[#8b8aa8] text-xs">{selected?.id === sub.id ? "▲" : "▼"}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detay */}
        {selected && (
          <div className="card mt-4 border-[#7c6aff]/30">
            <h3 className="font-medium mb-4 text-sm">Cevap Detayları</h3>
            <div className="space-y-3">
              {selected.answers?.map((ans: any, i: number) => (
                <div
                  key={ans.question_id}
                  className={`rounded-xl p-4 border-l-2 ${
                    ans.score === ans.max_score ? "bg-[#4fffb0]/5 border-[#4fffb0]" :
                    ans.score > 0 ? "bg-amber-400/5 border-amber-400" :
                    "bg-red-400/5 border-red-400"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium">Soru {i + 1}</span>
                    <span className={`text-xs font-mono ${ans.score === ans.max_score ? "text-[#4fffb0]" : ans.score > 0 ? "text-amber-400" : "text-red-400"}`}>
                      {ans.score}/{ans.max_score} puan
                    </span>
                  </div>
                  <p className="text-xs text-[#8b8aa8] mb-1">Cevap: {ans.student_answer || "(boş)"}</p>
                  {ans.ai_feedback && (
                    <div className="bg-[#7c6aff]/10 border border-[#7c6aff]/20 rounded-lg p-2 mt-2">
                      <p className="text-[10px] text-[#7c6aff] font-mono mb-1">AI GERİ BİLDİRİMİ</p>
                      <p className="text-xs text-[#8b8aa8]">{ans.ai_feedback}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
