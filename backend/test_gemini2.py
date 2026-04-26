import urllib.request, json, time

API_KEY = input("Yeni Gemini API Key: ").strip()

models_to_test = [
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash-lite-001", 
    "gemini-2.0-flash-001",
    "gemma-3-4b-it",
]

for model in models_to_test:
    print(f"\n{model} deneniyor...")
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}"
        body = json.dumps({"contents": [{"parts": [{"text": "2+2=?"}]}]}).encode()
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=15) as res:
            data = json.loads(res.read())
        print(f"BASARILI: {data['candidates'][0]['content']['parts'][0]['text']}")
        print(f"\n>>> Çalışan model: {model}")
        break
    except urllib.error.HTTPError as e:
        print(f"HATA {e.code}: {e.reason}")
        time.sleep(1)
    except Exception as e:
        print(f"HATA: {e}")