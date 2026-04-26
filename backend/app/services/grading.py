import json
import time
import urllib.request
from app.core.config import settings

def gemini_complete(prompt: str) -> str:
    models = ["gemma-3-4b-it", "gemma-3-1b-it", "gemini-2.0-flash-lite"]
    last_error = None
    for model in models:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={settings.GEMINI_API_KEY}"
            body = json.dumps({
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.2, "maxOutputTokens": 500}
            }).encode("utf-8")
            req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as res:
                data = json.loads(res.read())
            return data["candidates"][0]["content"]["parts"][0]["text"].strip()
        except urllib.error.HTTPError as e:
            last_error = e
            if e.code == 429:
                time.sleep(3)
                continue
            elif e.code == 404:
                continue
            else:
                raise Exception(f"Gemini API hatasi ({e.code})")
        except Exception as e:
            last_error = e
            continue
    raise Exception(f"Gemini API ulasılamadı: {last_error}")

def letter_grade(pct: float) -> str:
    if pct >= 90: return "AA"
    if pct >= 85: return "BA"
    if pct >= 75: return "BB"
    if pct >= 65: return "CB"
    if pct >= 55: return "CC"
    return "FF"

def grade_multiple_choice(correct_answer: str, student_answer: str, points: int) -> dict:
    is_correct = (student_answer or "").strip().upper() == (correct_answer or "").strip().upper()
    return {
        "score": points if is_correct else 0,
        "is_correct": is_correct,
        "ai_feedback": "Dogru cevap." if is_correct else f"Yanlis. Dogru cevap: {correct_answer}",
    }

def grade_open_ended(question_text: str, answer_key: str, rubric: str, student_answer: str, points: int) -> dict:
    if not student_answer or student_answer.strip() == "":
        return {"score": 0, "is_correct": False, "ai_feedback": "Cevap bos bırakıldı."}

    def fallback_grade():
        if not answer_key:
            return {"score": round(points * 0.5), "is_correct": True,
                    "ai_feedback": "Cevap alındı (AI degerlendirmesi gecici olarak kullanılamıyor)."}
        key_words = set(answer_key.lower().split())
        ans_words = set(student_answer.lower().split())
        ratio = len(key_words & ans_words) / len(key_words) if key_words else 0.5
        score = round(points * min(ratio * 1.5, 1.0))
        return {"score": score, "is_correct": ratio > 0.4,
                "ai_feedback": f"Otomatik degerlendirme: Cevabınız anahtar kelimeler açısından %{int(ratio*100)} eslesme sagladi."}

    prompt = f"""Sen bir universite sinav degerlendirme asistanisın. Ogrencinin acik uclu soruya verdigi cevabı degerlendir.

SORU: {question_text}

CEVAP ANAHTARI: {answer_key}
{f"RUBRIK: {rubric}" if rubric else ""}

OGRENCININ CEVABI: {student_answer}

Degerlendirme kriterleri:
- Icerik dogrulugu ve eksiksizligi
- Anahtar kavramların kullanımı
- Kavrayis derinligi
- Kismi puan ver (tam dogru olmasa bile)

SADECE JSON dondur, baska hicbir sey yazma:
{{"score_percent": 0-100 arası tam sayı, "feedback": "Turkce geri bildirim (2-3 cumle)"}}"""

    try:
        text = gemini_complete(prompt)
        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        text = text.strip()
        parsed = json.loads(text)
        score_pct = max(0, min(100, int(parsed.get("score_percent", 0))))
        score = round(points * score_pct / 100)
        return {
            "score": score,
            "is_correct": score_pct >= 60,
            "ai_feedback": parsed.get("feedback", ""),
        }
    except Exception as e:
        print(f"Gemini hatası, fallback kullanılıyor: {e}")
        return fallback_grade()

def grade_exam(questions: list, answers: dict, passing_score: int) -> dict:
    results = []
    total_score = 0
    max_score = 0

    for q in questions:
        max_score += q.points
        student_ans = answers.get(q.id, "")

        if q.type == "multiple_choice":
            result = grade_multiple_choice(q.correct_answer, student_ans, q.points)
        else:
            result = grade_open_ended(q.text, q.answer_key or "", q.rubric or "", student_ans, q.points)

        total_score += result["score"]
        results.append({
            "question_id": q.id,
            "student_answer": student_ans,
            "score": result["score"],
            "max_score": q.points,
            "is_correct": result["is_correct"],
            "ai_feedback": result["ai_feedback"],
        })

    percentage = round(total_score / max_score * 100, 1) if max_score > 0 else 0
    passed = percentage >= passing_score

    return {
        "total_score": total_score,
        "max_score": max_score,
        "percentage": percentage,
        "letter_grade": letter_grade(percentage),
        "passed": passed,
        "answers": results,
    }