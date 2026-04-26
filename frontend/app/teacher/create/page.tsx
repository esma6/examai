"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { examApi } from "@/lib/api";
import Navbar from "@/components/Navbar";

interface Question {
  id: string;
  type: "multiple_choice" | "open_ended";
  text: string;
  points: number;
  options?: { letter: string; text: string }[];
  correct_answer?: string;
  answer_key?: string;
  rubric?: string;
  order: number;
}

function newMCQ(order: number): Question {
  return {
    id: crypto.randomUUID(),
    type: "multiple_choice",
    text: "",
    points: 25,
    options: [
      { letter: "A", text: "" },
      { letter: "B", text: "" },
      { letter: "C", text: "" },
      { letter: "D", text: "" },
    ],
    correct_answer: "A",
    order,
  };
}

function newOpenQ(order: number): Question {
  return { id: crypto.randomUUID(), type: "open_ended", text: "", points: 50, answer_key: "", rubric: "", order };
}

export default function CreateExam() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [passingScore, setPassingScore] = useState(55);
  const [questions, setQuestions] = useState<Question[]>([newMCQ(0)]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateQ(id: string, patch: Partial<Question>) {
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  }

  function updateOption(qid: string, letter: string, text: string) {
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === qid
          ? { ...q, options: q.options?.map((o) => (o.letter === letter ? { ...o, text } : o)) }
          : q
      )
    );
  }

  function removeQ(id: string) {
    setQuestions((qs) => qs.filter((q) => q.id !== id));
  }

  async function handleSave(publish: boolean) {
    if (!title.trim()) { setError("Sınav başlığı gerekli"); return; }
    if (questions.length === 0) { setError("En az bir soru ekleyin"); return; }
    setSaving(true);
    setError("");
    try {
      const payload = {
        title, description, passing_score: passingScore,
        questions: questions.map((q, i) => ({ ...q, order: i, id: undefined })),
      };
      const res = await examApi.create(payload);
      if (publish) await examApi.publish(res.data.id);
      router.push("/teacher");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Kayıt başarısız");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.back()} className="text-[#8b8aa8] hover:text-white text-sm">← Geri</button>
          <h2 className="text-xl font-bold" style={{ fontFamily: "Syne, sans-serif" }}>Yeni Sınav</h2>
        </div>

        {/* Sınav Bilgileri */}
        <div className="card mb-4">
          <h3 className="font-medium mb-4 text-sm text-[#8b8aa8]">Sınav Bilgileri</h3>
          <div className="space-y-3">
            <div>
              <label className="label">Başlık *</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn: Veri Yapıları Ara Sınavı" />
            </div>
            <div>
              <label className="label">Açıklama</label>
              <textarea className="input resize-none" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Sınav hakkında kısa açıklama..." />
            </div>
            <div>
              <label className="label">Geçme Notu (%)</label>
              <input className="input" type="number" min={0} max={100} value={passingScore} onChange={(e) => setPassingScore(Number(e.target.value))} style={{ width: 100 }} />
            </div>
          </div>
        </div>

        {/* Sorular */}
        <div className="space-y-4 mb-4">
          {questions.map((q, idx) => (
            <div key={q.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 bg-[#7c6aff] rounded-md flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${q.type === "multiple_choice" ? "text-[#4fffb0] border-[#4fffb0]/30" : "text-amber-400 border-amber-400/30"}`}>
                    {q.type === "multiple_choice" ? "Çoktan Seçmeli" : "Açık Uçlu"}
                  </span>
                </div>
                <button onClick={() => removeQ(q.id)} className="text-xs text-[#8b8aa8] hover:text-red-400 transition-colors">Sil</button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="label">Soru Metni</label>
                  <textarea className="input resize-none" rows={2} value={q.text} onChange={(e) => updateQ(q.id, { text: e.target.value })} placeholder="Soruyu buraya yazın..." />
                </div>

                {q.type === "multiple_choice" && (
                  <>
                    <div>
                      <label className="label">Şıklar</label>
                      <div className="grid grid-cols-2 gap-2">
                        {q.options?.map((o) => (
                          <div key={o.letter} className="flex items-center gap-2">
                            <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono flex-shrink-0 ${q.correct_answer === o.letter ? "bg-[#4fffb0]/20 text-[#4fffb0]" : "bg-[#1e1e28] text-[#8b8aa8]"}`}>{o.letter}</span>
                            <input className="input flex-1" value={o.text} onChange={(e) => updateOption(q.id, o.letter, e.target.value)} placeholder={`${o.letter} şıkkı`} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div>
                        <label className="label">Doğru Cevap</label>
                        <select className="input" style={{ width: 80 }} value={q.correct_answer} onChange={(e) => updateQ(q.id, { correct_answer: e.target.value })}>
                          {["A", "B", "C", "D"].map((l) => <option key={l}>{l}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="label">Puan</label>
                        <input className="input" type="number" style={{ width: 80 }} value={q.points} onChange={(e) => updateQ(q.id, { points: Number(e.target.value) })} />
                      </div>
                    </div>
                  </>
                )}

                {q.type === "open_ended" && (
                  <>
                    <div>
                      <label className="label">Cevap Anahtarı (AI referansı)</label>
                      <textarea className="input resize-none" rows={3} value={q.answer_key} onChange={(e) => updateQ(q.id, { answer_key: e.target.value })} placeholder="Beklenen cevabı ve anahtar kavramları yazın..." />
                    </div>
                    <div>
                      <label className="label">Değerlendirme Rubriği (opsiyonel)</label>
                      <input className="input" value={q.rubric} onChange={(e) => updateQ(q.id, { rubric: e.target.value })} placeholder="Örn: İçerik %60, Terminoloji %20, Örnekler %20" />
                    </div>
                    <div>
                      <label className="label">Puan</label>
                      <input className="input" type="number" style={{ width: 80 }} value={q.points} onChange={(e) => updateQ(q.id, { points: Number(e.target.value) })} />
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Soru Ekle */}
        <div className="flex gap-2 mb-6">
          <button className="btn-outline text-xs" onClick={() => setQuestions((qs) => [...qs, newMCQ(qs.length)])}>+ Çoktan Seçmeli</button>
          <button className="btn-outline text-xs" onClick={() => setQuestions((qs) => [...qs, newOpenQ(qs.length)])}>+ Açık Uçlu</button>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <div className="flex gap-3 justify-end">
          <button className="btn-outline" onClick={() => handleSave(false)} disabled={saving}>Taslak Kaydet</button>
          <button className="btn-primary" onClick={() => handleSave(true)} disabled={saving}>
            {saving ? "Kaydediliyor..." : "Kaydet & Yayınla"}
          </button>
        </div>
      </div>
    </div>
  );
}
