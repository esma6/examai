"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { examApi } from "@/lib/api";
import Navbar from "@/components/Navbar";

// MathJax global type
declare global {
  interface Window { MathJax: any; }
}

function mathTypeset(el: HTMLElement) {
  if (!window.MathJax) return;
  if (typeof window.MathJax.typesetPromise === "function") {
    window.MathJax.typesetPromise([el]).catch(() => {});
  }
}

function MathRenderer({ children }: { children: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (ref.current) mathTypeset(ref.current);
    }, 300);
    return () => clearTimeout(timer);
  }, [children]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: children }} />;
}

function FormulaEditor({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  const [tab, setTab] = useState<"write" | "preview">("write");
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tab === "preview" && previewRef.current && window.MathJax) {
      previewRef.current.innerHTML = value
        .replace(/\$\$(.+?)\$\$/gs, (_, m) => `\\[${m}\\]`)
        .replace(/\$(.+?)\$/g, (_, m) => `\\(${m}\\)`);
      mathTypeset(previewRef.current);
    }
  }, [tab, value]);

  const insertFormula = (formula: string) => {
    onChange(value + formula);
    setTab("write");
  };

  return (
    <div className="rounded-xl border border-[#2a2a38] overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 bg-[#1e1e28] border-b border-[#2a2a38] flex-wrap">
        <span className="text-[10px] text-[#8b8aa8] mr-2 font-mono">FORMÜL</span>
        {[
          { label: "x²", val: "$x^{2}$" },
          { label: "xₙ", val: "$x_{n}$" },
          { label: "√", val: "$\\sqrt{x}$" },
          { label: "∫", val: "$\\int_{a}^{b} f(x)dx$" },
          { label: "∑", val: "$\\sum_{i=1}^{n} x_i$" },
          { label: "π", val: "$\\pi$" },
          { label: "∞", val: "$\\infty$" },
          { label: "≤", val: "$\\leq$" },
          { label: "≥", val: "$\\geq$" },
          { label: "≠", val: "$\\neq$" },
          { label: "α", val: "$\\alpha$" },
          { label: "β", val: "$\\beta$" },
          { label: "Δ", val: "$\\Delta$" },
          { label: "a/b", val: "$\\frac{a}{b}$" },
          { label: "→", val: "$\\rightarrow$" },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => insertFormula(btn.val)}
            className="px-2 py-1 text-xs bg-[#0f0f13] border border-[#2a2a38] rounded-md text-[#8b8aa8] hover:border-[#7c6aff] hover:text-[#7c6aff] transition-colors font-mono"
            title={btn.val}
          >
            {btn.label}
          </button>
        ))}
        <div className="ml-auto flex gap-1">
          <button type="button" onClick={() => setTab("write")}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${tab === "write" ? "bg-[#7c6aff] text-white" : "text-[#8b8aa8] hover:text-white"}`}>
            Yaz
          </button>
          <button type="button" onClick={() => setTab("preview")}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${tab === "preview" ? "bg-[#7c6aff] text-white" : "text-[#8b8aa8] hover:text-white"}`}>
            Önizle
          </button>
        </div>
      </div>

      {tab === "write" ? (
        <textarea
          className="w-full bg-[#0f0f13] text-[#f0effe] text-sm px-4 py-3 outline-none resize-none font-mono"
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "Cevabınızı buraya yazın...\nFormül için: $x^2 + y^2 = r^2$ veya $$\\int_0^1 f(x)dx$$"}
        />
      ) : (
        <div
          ref={previewRef}
          className="min-h-[120px] px-4 py-3 text-sm text-[#f0effe] bg-[#0f0f13] leading-relaxed"
        />
      )}

      <div className="px-3 py-1.5 bg-[#1e1e28] border-t border-[#2a2a38]">
        <p className="text-[10px] text-[#555570] font-mono">
          Satır içi formül: $formül$ &nbsp;|&nbsp; Blok formül: $$formül$$
        </p>
      </div>
    </div>
  );
}

function letterColor(g: string) {
  if (g === "AA") return "#4fffb0";
  if (g === "BA" || g === "BB") return "#7c6aff";
  if (g === "CB" || g === "CC") return "#ffb347";
  return "#ff6b6b";
}

export default function TakeExamPage() {
  const router = useRouter();
  const params = useParams();
  const examId = Number(params.id);
  const [exam, setExam] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);
  const [mathLoaded, setMathLoaded] = useState(false);

  // MathJax yükle
  useEffect(() => {
    if (window.MathJax) { setMathLoaded(true); return; }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js";
    script.async = true;
    (window as any).MathJax = {
      tex: { inlineMath: [["$", "$"], ["\\(", "\\)"]], displayMath: [["$$", "$$"], ["\\[", "\\]"]] },
      startup: { ready() { (window as any).MathJax.startup.defaultReady(); setMathLoaded(true); } }
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    examApi.takeExam(examId)
      .then((res) => setExam(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Sınav yüklenemedi"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit() {
    const unanswered = exam.questions.filter((q: any) => !answers[q.id]);
    if (unanswered.length > 0 && !confirm(`${unanswered.length} soru cevaplanmamış. Yine de göndermek istiyor musunuz?`)) return;
    setSubmitting(true);
    setError("");
    try {
      const answerList = exam.questions.map((q: any) => ({
        question_id: q.id,
        student_answer: answers[q.id] || "",
      }));
      const res = await examApi.submitExam(examId, answerList);
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Gönderme başarısız");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p className="text-[#8b8aa8]">Yükleniyor...</p></div>;
  if (error && !exam) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button className="btn-outline" onClick={() => router.push("/student")}>Geri Dön</button>
      </div>
    </div>
  );

  // Sonuç ekranı
  if (result) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-8">
          <div className="card text-center mb-6">
            <p className="text-[#8b8aa8] text-sm mb-2">Sınav Tamamlandı</p>
            <p className="text-6xl font-bold mb-2" style={{ fontFamily: "Syne, sans-serif", color: letterColor(result.letter_grade) }}>
              {result.letter_grade}
            </p>
            <p className="text-2xl font-bold mb-1">%{Math.round(result.percentage)}</p>
            <p className="text-[#8b8aa8] text-sm">{result.total_score} / {result.max_score} puan</p>
            <span className={`inline-block mt-3 text-sm px-4 py-1 rounded-full border ${result.passed ? "text-[#4fffb0] border-[#4fffb0]/30 bg-[#4fffb0]/10" : "text-red-400 border-red-400/30 bg-red-400/10"}`}>
              {result.passed ? "GEÇTİ" : "KALDI"}
            </span>
          </div>

          <h3 className="font-medium mb-3 text-sm text-[#8b8aa8]">Soru Bazlı Sonuçlar</h3>
          <div className="space-y-3 mb-6">
            {result.answers?.map((ans: any, i: number) => (
              <div key={ans.question_id} className={`card border-l-2 ${ans.score === ans.max_score ? "border-[#4fffb0]" : ans.score > 0 ? "border-amber-400" : "border-red-400"}`}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">Soru {i + 1}</span>
                  <span className={`text-sm font-mono font-bold ${ans.score === ans.max_score ? "text-[#4fffb0]" : ans.score > 0 ? "text-amber-400" : "text-red-400"}`}>
                    {ans.score}/{ans.max_score}
                  </span>
                </div>
                {ans.student_answer && <p className="text-xs text-[#8b8aa8] mb-2 font-mono">{ans.student_answer}</p>}
                {ans.ai_feedback && (
                  <div className="bg-[#7c6aff]/10 border border-[#7c6aff]/20 rounded-lg p-2">
                    <p className="text-[10px] text-[#7c6aff] font-mono mb-1">AI GERİ BİLDİRİMİ</p>
                    <p className="text-xs text-[#8b8aa8]">{ans.ai_feedback}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          <button className="btn-primary w-full" onClick={() => router.push("/student")}>Ana Sayfaya Dön</button>
        </div>
      </div>
    );
  }

  const sorted = [...(exam?.questions || [])].sort((a: any, b: any) => a.order - b.order);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold" style={{ fontFamily: "Syne, sans-serif" }}>{exam?.title}</h2>
          {exam?.description && <p className="text-[#8b8aa8] text-sm mt-1">{exam.description}</p>}
          <p className="text-[#8b8aa8] text-xs mt-2">{sorted.length} soru · Geçme: %{exam?.passing_score}</p>
        </div>

        <div className="space-y-6 mb-8">
          {sorted.map((q: any, idx: number) => (
            <div key={q.id} className="card">
              <div className="flex items-start gap-3 mb-4">
                <span className="w-7 h-7 bg-[#7c6aff] rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{idx + 1}</span>
                <div className="flex-1">
                  <MathRenderer>{q.text}</MathRenderer>
                  <p className="text-xs text-[#8b8aa8] mt-1">{q.points} puan</p>
                </div>
              </div>

              {q.type === "multiple_choice" ? (
                <div className="space-y-2 ml-10">
                  {q.options?.map((o: any) => (
                    <label key={o.letter} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${answers[q.id] === o.letter ? "border-[#7c6aff] bg-[#7c6aff]/10" : "border-[#2a2a38] hover:border-[#7c6aff]/40"}`}>
                      <input type="radio" name={`q-${q.id}`} value={o.letter}
                        checked={answers[q.id] === o.letter}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.letter }))}
                        className="accent-[#7c6aff]" />
                      <span className="text-xs font-mono text-[#7c6aff] w-4">{o.letter}</span>
                      <span className="text-sm">{o.text}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="ml-10">
                  <FormulaEditor
                    value={answers[q.id] || ""}
                    onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <button className="btn-primary w-full py-3 text-base" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "AI Değerlendiriyor..." : "Sınavı Gönder & Değerlendir"}
        </button>
      </div>
    </div>
  );
}
