#!/usr/bin/env python3
"""Feza'nın Piyano Sahnesi – anlatıcı sözlerini kaydeder → sesler/anlatici.js (mp3, base64; file:// altında da çalışır).

YÖNTEM: bilgisayarda çalışan açık model; hiçbir metin internete gitmez. Ses, Dinozor Vadisi, Meyve Şöleni ve Pırıl'daki anlatıcının AYNISIDIR.
  Model : openbmb/VoxCPM2 (Apache-2.0)
  Ses   : sesler/uretim/anlatici_ornek.flac — gerçek kimseye ait değil; modele yazılı tarifle ("sıcak, doğal, genç kadın sesi") ürettirildi.
  Seçim : her söz en çok DENEME kez üretilir; Whisper geri yazar, harfi harfine tutmayan elenir; kalanlardan doğallık puanı (DistillMOS),
          hızı ve perdesi en iyi olan alınır. Hiçbiri tutmazsa söz KAYDEDİLMEZ, uyarı çıkar.
  Son   : baş/son sessizliği kırpılır, -17 LUFS, tepe en çok -1,5 dB, 24 kHz mono 48k mp3.

Çalıştır:  python sesler/uretim/gen_voice.py                    yalnız yeni/değişen sözler
           python sesler/uretim/gen_voice.py --liste            listele (YENİ = henüz kaydedilmemiş)
           python sesler/uretim/gen_voice.py --yalniz=pop1,cek1 bunları yeniden kaydet
           python sesler/uretim/gen_voice.py --denetle          paketteki SON kayıtları ölç ve Whisper ile yeniden yazdır
Modeller ve Python ortamı (yalnız okunur): DINO_SES ortam değişkeni, yoksa <kullanıcı>/ses-araclari/ses_tts (kurulumu Dinozor Vadisi/gen_voice.py başında).
Denemelerin yazıldığı yer: PIYANO_SES, yoksa <kullanıcı>/piyano-ses/ham
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük, İngilizce sözcük, üzen ya da azarlayan söz yok."""
import base64, json, os, re, subprocess, sys
sys.dont_write_bytecode = True
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass

SOZ = {
    # --- karşılama
    "menu1": "Hoş geldin Feza! Orkestran seni bekliyor.",
    "menu2": "Yine geldin, ne güzel! Bugün ne çalalım?",
    "hikaye1": "Feza, bu sahne senin! Hadi, kendi orkestranı kuralım.",
    "hikaye2": "Bir şarkıyı bitirince, yeni bir arkadaş orkestraya katılıyor.",
    "sec1": "Hangi şarkıyı çalmak istersin?",
    "do_yeri": "Bak, iki siyah tuşun solunda Do var.",
    "sag_ince": "Sağa doğru gidince sesler inceliyor.",
    "sol_kalin": "Sola doğru gidince sesler kalınlaşıyor.",
    # --- şarkıların tanıtımı
    "sarki_1": "Küçük Kuzu! Kuzu, taşlardan zıplayarak sana gelmek istiyor.",
    "sarki_2": "Cingıl Bels! Penguen, kızakla tepeden kaymaya hazır.",
    "sarki_3": "Neşeye Övgü! Tavşan, bulutların üstünde konser verecek.",
    "sarki_4": "Küçük Kurbağa! Nilüferlerin üstünden karşıya geçmek istiyor.",
    "sarki_5": "Ayıcık hâlâ uyuyor! Bu şarkıyla onu uyandıralım.",
    "sarki_6": "Arı Vız Vız! Sen çaldıkça çiçekler açacak.",
    "sarki_7": "Ceviz Adam! Onu notalarla, parça parça kuracağız.",
    "sarki_8": "Daha Dün Annemizin! Her nota, gökte bir yıldız yakacak.",
    "sarki_9": "Ali Babanın Çiftliği! Bakalım ahırdan kimler çıkacak?",
    "sarki_10": "İyi ki Doğdun! Hadi, birlikte kocaman bir pasta yapalım.",
    # --- arkadaşlar ve çalgıları
    "tan_1": "Kuzu, üçgen zil çalıyor.",
    "tan_2": "Penguen, çıngırak çalıyor.",
    "tan_3": "Tavşan, keman çalıyor.",
    "tan_4": "Kurbağa, tahta blok çalıyor.",
    "tan_5": "Ayıcık, çan çalıyor.",
    "tan_6": "Minik arı, vızıldayarak şarkı söylüyor.",
    "tan_7": "Ceviz Adam, marakas sallıyor.",
    "tan_8": "Baykuş, çelesta çalıyor. Sesi yıldızlar gibi.",
    "tan_9": "İnek, tuba çalıyor. Sesi çok kalın!",
    "tan_10": "Kaplumbağa, davul çalıyor.",
    # --- üç basamak
    "basamak1": "Önce şarkıyla tanışalım. Hiç acelemiz yok.",
    "basamak2": "Şimdi baştan sona, birlikte çalalım.",
    "basamak3": "Konser zamanı! Herkes seni dinlemeye geldi.",
    "dinle2": "Şimdi arkadaşın çalacak, sen dinle.",
    "dinle3": "Şimdi devamını dinleyelim.",
    "dinle4": "Bak, hangi tuşlar yanıyor?",
    "dinle5": "Şimdi iyice kulak ver.",
    "sen1": "Şimdi sen!",
    "sen2": "Sıra sende Feza!",
    "sen3": "Hadi, sen de çal!",
    "sen4": "Aynısını sen çalabilir misin?",
    "birles1": "Şimdi ikisini arka arkaya çal.",
    "hepsi1": "Şimdi hepsini, arkadaşlarınla birlikte çal!",
    # --- yardım
    "bekle1": "Müzik seni bekliyor, acele etme.",
    "bekle2": "Parlayan tuşu görüyor musun?",
    "ip1": "Parlayan tuşa basalım.",
    "ip2": "Bir de şu parlayan tuşu dene.",
    "yavas1": "Burayı bir kez daha, yavaşça çalalım.",
    "yavas2": "Bir daha dinleyelim, sonra birlikte çalarız.",
    "uzun1": "Bu nota uzun. Parmağını tuşta tut.",
    # --- övgü (seyrek)
    "ovgu1": "Çok güzel çaldın!",
    "ovgu2": "İşte bu!",
    "ovgu3": "Bravo Feza!",
    "ovgu4": "Kulağın ne kadar iyi!",
    "ovgu5": "Aferin Feza!",
    "ovgu6": "Bak, orkestra da çok beğendi!",
    "ovgu7": "Şarkı tam böyle çalınır!",
    "ovgu8": "Bütün sesleri sırasıyla buldun!",
    # --- şarkının ortası: hikâye nerede
    "orta_1": "Kuzu sana yaklaşıyor!",
    "orta_2": "Kızak kayıyor, çanlar çalıyor!",
    "orta_3": "Bak, ışıklar birer birer yanıyor.",
    "orta_4": "Kurbağa yolu yarıladı!",
    "orta_5": "Ayıcık kıpırdanıyor, uyanacak galiba!",
    "orta_6": "Çiçekler açıyor, kavanoz balla doluyor.",
    "orta_7": "Ceviz Adam yavaş yavaş kuruluyor.",
    "orta_8": "Bak, yıldızlar birleşip resim oluyor.",
    "orta_9": "Bir kapı daha açıldı! Kim çıktı?",
    "orta_10": "Pasta kat kat büyüyor!",
    # --- şarkı bitti
    "bitti_1": "Kuzu yanına geldi! Çok sevindi.",
    "bitti_2": "Kızak aşağıya indi! Ne güzel kaydık.",
    "bitti_3": "Perde açıldı, bütün ışıklar yandı!",
    "bitti_4": "Kurbağa karşıya geçti!",
    "bitti_5": "Günaydın ayıcık! Sonunda uyandın.",
    "bitti_6": "Bütün çiçekler açtı, kavanoz bal doldu!",
    "bitti_7": "Ceviz Adam tamamlandı! Bak, dans ediyor.",
    "bitti_8": "Gökyüzü senin yıldızlarınla doldu!",
    "bitti_9": "Bütün hayvanlar dışarı çıktı!",
    "bitti_10": "Pasta hazır! Hadi, mumları üfle.",
    # --- orkestraya katılma
    "katil_1": "Kuzu orkestraya katıldı! Üçgen ziliyle sana eşlik edecek.",
    "katil_2": "Penguen de artık orkestrada! Çıngırağını dinle.",
    "katil_3": "Tavşan orkestraya katıldı! Kemanı da yanında.",
    "katil_4": "Kurbağa orkestraya katıldı! Tahta bloğu tık tık çalıyor.",
    "katil_5": "Ayıcık orkestraya katıldı! Çanını da getirdi.",
    "katil_6": "Minik arı orkestraya katıldı! Seninle birlikte vızıldayacak.",
    "katil_7": "Ceviz Adam da artık orkestrada! Marakaslarını sallıyor.",
    "katil_8": "Baykuş orkestraya katıldı! Çelestasını dinle.",
    "katil_9": "İnek orkestraya katıldı! Kocaman tubasını üflüyor.",
    "katil_10": "Kaplumbağa da artık orkestrada! Davulu çok güzel çalıyor.",
    "ork_5": "Orkestranda beş arkadaş oldu!",
    "ork_9": "Orkestraya bir arkadaş daha gelecek.",
    # --- kısa oyunlar
    "yanki1": "Yankı oyunu! Dinle, sonra aynısını çal.",
    "yanki2": "Duyduğun sesleri tek tek buldun!",
    "yanki3": "Bir daha dinleyelim mi?",
    "hangi1": "Bu notanın tuşu hangisi?",
    "hangi2": "Buldun, balon patladı!",
    "hangi3": "Yukarıdaki notalar daha ince ses çıkarır.",
    # --- serbest sahne
    "serbest1": "Burada istediğini çal. Orkestra sana uyacak.",
    "serbest2": "Şimdi senin şarkını dinleyelim!",
    # --- büyük konser
    "buyuk1": "On arkadaşın hepsi burada! Büyük konser başlıyor!",
    "buyuk2": "Bu orkestrayı sen kurdun Feza!",
    "buyuk3": "Bütün salon seni alkışlıyor!",
    # --- nota adları için ham kayıt (oyunda doğrudan söylenmez; nota_adi.py buradan keser)
    "dizi1": "Do. Re. Mi. Fa. Sol. La. Si.",
}
# Whisper yabancı adı kendi yazımıyla yazar; bunlar aynı sayılır
YAZIM = [("penguin", "penguen"), ("jinglebells", "cingılbels"), ("cinglebells", "cingılbels"), ("cinglebels", "cingılbels"), ("jinglebels", "cingılbels"), ("jingılbells", "cingılbels"), ("cingılbells", "cingılbels"), ("çingılbels", "cingılbels"), ("sirasende", "sırasende"), ("onarkadaşınhepsi", "onarkadaşınhepsi")]
OKUNUS = [(r"\bFeza\b", "Fezâ")]   # uzatma işareti olmazsa model "Feyza" okuyor
URET = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(URET); PAKET = os.path.join(OUT, "anlatici.js")
EV = os.path.expanduser("~"); ATOLYE = os.environ.get("DINO_SES") or os.path.join(EV, "ses-araclari", "ses_tts")
HAM = os.environ.get("PIYANO_SES") or os.path.join(EV, "piyano-ses", "ham")
ORNEK = os.path.join(URET, "anlatici_ornek.flac")
ORNEK_METIN = "Merhaba! Bugün seninle birlikte kocaman bir ormana gidiyoruz. Bak bakalım, orada kimler varmış? Hadi, elimi tut, hiç korkma!"
DENEME, YETER, ESIK, COKIYI, LUFS = 14, 2, 3.5, 4.0, -17.0   # ESIK üstü YETER kayıt ya da COKIYI üstü tek kayıt çıkınca durur; puan hızlı okumayı ağır cezalandırır: 5 yaş için hece/sn 5,5 civarı


def okunus(t):
    for a, b in OKUNUS: t = re.sub(a, b, t)
    return t
def harfler(s):
    s = re.sub(r"\b[1-3]\b", lambda m: ("bir", "iki", "üç")[int(m[0]) - 1], s)   # Whisper sayıyı rakamla yazabilir
    s = s.replace("I", "ı").replace("İ", "i").lower().replace("â", "a").replace("î", "i").replace("haydi", "hadi")
    return re.sub(r"[^a-zçğıöşü]", "", s)
def tutar(t, k):
    a = harfler(t)
    for x, y in YAZIM: a = a.replace(x, y)
    return a == harfler(SOZ[k])
def oku():
    try: s = open(PAKET, encoding="utf-8").read(); return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except Exception: return {}
def yaz(P):
    with open(PAKET + ".yeni", "w", encoding="utf-8", newline="\n") as f:
        f.write("/* gen_voice.py yazar; elle değiştirme. Anlatıcı cümleleri: b mp3 (base64), s süre (sn), m metin. */\nwindow.SES_ANLATICI = {\n")
        f.write(",\n".join(f'"{k}": ' + json.dumps(P[k], ensure_ascii=False) for k in SOZ if k in P)); f.write("\n};\n")
    os.replace(PAKET + ".yeni", PAKET)
def ff():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
def kes(x, sr, esik=-42, bas=0.04, son=0.12):
    import numpy as np
    n = int(sr * 0.01); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2) + 1e-12) for i in range(0, len(x) - n, n)])
    s = np.where(20 * np.log10(e / (e.max() + 1e-9) + 1e-9) > esik)[0]
    return x[max(0, int((s[0] * 0.01 - bas) * sr)):min(len(x), int(((s[-1] + 1) * 0.01 + son) * sr))].copy()
def olc_lufs(x, sr):
    import numpy as np, pyloudnorm as pyln
    return float(pyln.Meter(sr, block_size=0.4).integrated_loudness(np.pad(x, int(sr * 0.25))))
def duzey(x, sr):
    import numpy as np
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    x = x - x.mean(); lim, n = 10 ** (-1.5 / 20), int(sr * 0.005) | 1
    for _ in range(4):
        x = x * 10 ** ((LUFS - olc_lufs(x, sr)) / 20); x = x * uniform_filter1d(minimum_filter1d(np.minimum(1, lim / np.maximum(np.abs(x), 1e-9)), 2 * n + 1), n)
    a, b = int(sr * 0.008), int(sr * 0.05); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def mp3(wav, k):
    import librosa, soundfile as sf
    x, sr = librosa.load(wav, sr=48000, mono=True); x = duzey(kes(x, sr), sr); ara, h = os.path.join(HAM, k + ".ara.wav"), os.path.join(HAM, k + ".mp3")
    sf.write(ara, x, sr); subprocess.run([ff(), "-y", "-loglevel", "error", "-i", ara, "-ar", "24000", "-ac", "1", "-b:a", "48k", h], check=True)
    return {"b": base64.b64encode(open(h, "rb").read()).decode(), "s": round(len(x) / sr, 2), "m": SOZ[k]}


class Kulak:
    """geri yazma + doğallık + perde"""
    def __init__(s):
        os.environ["TORCH_FORCE_WEIGHTS_ONLY_LOAD"] = "1"
        import torch, distillmos
        from transformers import WhisperForConditionalGeneration, WhisperProcessor
        y = os.path.join(ATOLYE, "m", "whisper")
        if not any(f.endswith(".safetensors") for f in os.listdir(y)): y += "_turbo"   # büyük modelin ağırlığı yoksa large-v3-turbo
        s.pr = WhisperProcessor.from_pretrained(y)
        s.wh = WhisperForConditionalGeneration.from_pretrained(y, dtype=torch.float16, use_safetensors=True).to("cuda").eval(); s.mos = distillmos.ConvTransformerSQAModel().eval().cuda(); s.torch = torch
    def dinle(s, x, metin):
        """x: 16 kHz; döner: (yazılan, mos, hız, perde, puan)"""
        import librosa, numpy as np
        T = s.torch
        with T.no_grad():
            f = s.pr(x, sampling_rate=16000, return_tensors="pt").input_features.to("cuda", T.float16)
            t = s.pr.batch_decode(s.wh.generate(f, language="tr", task="transcribe", max_new_tokens=100), skip_special_tokens=True)[0].strip(); d = float(s.mos(T.tensor(x, dtype=T.float32)[None].cuda())[0])
        hiz = len(re.findall("[aeıioöuü]", harfler(metin))) / max(0.2, len(x) / 16000 - 0.16)
        f0 = librosa.pyin(x.astype(np.float64), fmin=110, fmax=550, sr=16000)[0]; f0 = float(np.nanmedian(f0)) if np.isfinite(f0).any() else 110.0
        return t, d, hiz, f0, d - 0.9 * max(0, hiz - 5.4) - 0.15 * max(0, abs(12 * np.log2(f0 / 240)) - 2)


def kaydet(L):
    import librosa, soundfile as sf, torch
    from voxcpm import VoxCPM
    os.makedirs(HAM, exist_ok=True); ornek = os.path.join(HAM, "ornek.wav"); x, sr = sf.read(ORNEK); sf.write(ornek, x, sr)
    o = Kulak(); m = VoxCPM.from_pretrained(os.path.join(ATOLYE, "m", "voxcpm2"), load_denoiser=False, optimize=False); kotu = []
    for k in L:
        R = []
        for i in range(DENEME):
            wav = os.path.join(HAM, f"{k}-{i:02d}.wav"); torch.manual_seed(2000 + 37 * i + len(k))
            w = m.generate(text=okunus(SOZ[k]), cfg_value=(2.0, 1.7, 2.3)[i % 3], inference_timesteps=(10, 14)[i % 2], reference_wav_path=ornek, prompt_wav_path=ornek, prompt_text=ORNEK_METIN)
            sf.write(wav, w, m.tts_model.sample_rate); x, sr = librosa.load(wav, sr=16000); t, d, hiz, f0, p = o.dinle(kes(x, sr), SOZ[k]); R.append((tutar(t, k), p, wav, t))
            print(f"   {k}-{i:02d} {'+' if R[-1][0] else '-'} puan {p:.2f} mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
            iyi = [r[1] for r in R if r[0]]
            if iyi and (max(iyi) > COKIYI or sum(p > ESIK for p in iyi) >= YETER or len(iyi) >= 5 and max(iyi) > 2.8): break
        R.sort(key=lambda r: (r[0], r[1]), reverse=True)
        if R[0][0]: P = oku(); P[k] = mp3(R[0][2], k); yaz(P); print("TAMAM", k, os.path.basename(R[0][2]), P[k]["s"], flush=True)
        else: kotu.append(k); print("TUTMADI", k, flush=True)
    return kotu
def denetle():
    import librosa, numpy as np
    P = oku(); o = Kulak(); tam = 0
    for k, q in P.items():
        h = os.path.join(HAM, "_d.mp3"); open(h, "wb").write(base64.b64decode(q["b"])); x, sr = librosa.load(h, sr=None); t, d, hiz, f0, p = o.dinle(librosa.resample(x, orig_sr=sr, target_sr=16000), SOZ[k]); ok = tutar(t, k); tam += ok
        a = np.abs(x); s = np.where(a > 0.01)[0]
        print(f"{'OK  ' if ok else 'FARK'} {k:14} {len(x) / sr:.2f} sn  {olc_lufs(x, sr):6.1f} LUFS  tepe {20 * np.log10(a.max()):5.1f} dB  baş {s[0] / sr * 1000:3.0f} ms son {(len(x) - s[-1]) / sr * 1000:3.0f} ms  mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
    print(f"{tam}/{len(P)} harfi harfine; eksik: {[k for k in SOZ if k not in P]}")


if __name__ == "__main__":
    A = sys.argv[1:]; P = oku(); L = [k for k in SOZ if P.get(k, {}).get("m") != SOZ[k]]
    if "--liste" in A:
        for k, v in SOZ.items(): print("YENİ" if k in L else "    ", f"{k:14} {v}")
        sys.exit()
    if not os.environ.get("PIYANO_ORTAM"):   # kendi ortamı varsa onu, yoksa hazır ComfyUI Python'u + ek/ klasörünü kullanır
        aday = [os.path.join(ATOLYE, "ortam", "Scripts", "python.exe"), os.path.join(ATOLYE, "ortam", "bin", "python"),
                os.path.join(os.path.dirname(ATOLYE), "araclar", "comfy", "ComfyUI_windows_portable", "python_embeded", "python.exe")]
        py = next((p for p in aday if os.path.exists(p)), sys.executable)
        sys.exit(subprocess.run([py, "-B", os.path.abspath(__file__), *A], env={**os.environ, "PIYANO_ORTAM": "1", "PYTHONUTF8": "1", "HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1",
                                "HF_HUB_DISABLE_TELEMETRY": "1", "NUMBA_CACHE_DIR": os.path.join(HAM, "nb")}).returncode)
    ek = os.path.join(ATOLYE, "ek")
    if "python_embeded" in sys.executable and os.path.isdir(ek): sys.path.insert(0, ek)
    if "--denetle" in A: denetle(); sys.exit()
    for a in A:
        if a.startswith("--yalniz="): L = [k for k in a[9:].split(",") if k in SOZ]
    if "--paketle" in A: L = []
    k = kaydet(L) if L else []; yaz(oku())
    print("DİKKAT, doğru okunmadı, kaydedilmedi:" if k else "tamam", *k)
