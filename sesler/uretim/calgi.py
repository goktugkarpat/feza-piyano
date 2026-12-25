"""Orkestranın çalgı örnekleri → sesler/calgilar.js (mp3 base64)      sh calistir.sh calgi.py [--tayf çıktı.png]
Kayıt olanlar: VSCO 2 Community Edition (Versilian Studios, CC0 1.0) — üçgen, tahta blok, marakas, tef pulları, keman topluluğu, korno, kontrbas, arp, büyük davul, trampet.
Hesapla üretilenler: çıngırağın çanları, el çanı, kazoo, çelesta.
Her örnek: vuruşu dosyanın başında, tam akortlu (anahtar = midi numarası), kısa dönem şiddeti eşitlenmiş. VSCO klasörü: VSCO ortam değişkeni, yoksa <kullanıcı>/ses-araclari/ses/indir/vsco"""
from arac import *
import soundfile as sf
V = os.environ.get("VSCO") or os.path.join(os.path.expanduser("~"), "ses-araclari", "ses", "indir", "vsco"); P = "VSCO 1 Percussion/"
def oku(yol, oran=1.0):
    x, sr = sf.read(os.path.join(V, yol)); x = x.mean(1) if x.ndim > 1 else x; x = x - x.mean()
    h = oran * sr / SR; return np.interp(np.arange(0, len(x) - 1, h), np.arange(len(x)), x) if abs(h - 1) > 1e-6 else x
def bas_(x, pay=.0015, esik=.1):   # vuruşu başa al
    v = np.abs(x); i = int(np.argmax(v > v.max() * esik)); return x[max(0, i - n_(pay)):]
def duz(x, hedef, sure=None, a=.0008, b=.06):
    x = x[:n_(sure)] if sure else x; x = kenar(x, a, min(b, len(x) / SR / 3)); x = x * db(hedef - lufs(x, True)); return x * min(1, .89 / np.abs(x).max())
def vur(yol, sure, oran=1.0, alt=60, b=.08): return bas_(hp(oku(P + yol, oran), alt))[:n_(sure)]
def perde(x, m0):   # sürekli kısmın gerçek perdesini ölç, tam sayıya çek
    import librosa
    y = librosa.resample(x[n_(.12):n_(1.5)], orig_sr=SR, target_sr=22050); p = librosa.pyin(y, fmin=hz(m0 - 14), fmax=hz(m0 + 14), sr=22050, frame_length=4096, hop_length=512)[0]; return float(np.nanmedian(librosa.hz_to_midi(p)))
def tonlu(yol, m0, hedef_m, sure, giris, b):
    x = oku(yol); v = np.abs(sg.hilbert(x)); v = lp(v, 20, 1); i = int(np.argmax(v > v[:n_(2.5)].max() * giris)); x = x[max(0, i - n_(.004)):]
    m = perde(x, m0); h = 2 ** ((hedef_m - m) / 12); x = np.interp(np.arange(0, min(len(x) - 1, h * n_(sure + .1)), h), np.arange(len(x)), x); return x[:n_(sure)], m
def cingirak(g, tohum):   # çok sayıda küçük çan + gerçek tef pulları
    r = np.random.default_rng(tohum); t = T(.42); y = np.zeros(len(t))
    for _ in range(34):
        f = r.uniform(3100, 7600); d = r.gamma(1.3, .016); i = n_(min(d, .16)); u = t[:len(t) - i]
        y[i:] += r.uniform(.3, 1) * (np.sin(2 * np.pi * f * u + r.uniform(0, 6)) + .4 * np.sin(2 * np.pi * f * 1.52 * u)) * np.exp(-u * r.uniform(11, 24))
    y = tepe(y); return koy(y, tepe(vur(f"varWood/tambourine_up_{2 + tohum % 3}.wav", .3, 1, 2500)), .0, .45) * g
def elcani(m, sure=2.6):
    f = hz(m); t = T(sure); y = sum(a * np.sin(2 * np.pi * f * k * t + p) * np.exp(-t * d) for k, a, d, p in ((1, 1, 1.9, 0), (1.003, .25, 1.6, 1), (3.0, .42, 4.2, 0), (5.4, .12, 9, 0), (8.1, .06, 18, 0)) if f * k < 15000)
    return kenar(y, .0015, .5)
def kazoo(m, sure=2.6):   # yumuşak mırıltı: ses telleri + zar vızıltısı, titreşimli
    f = hz(m); t = T(sure); r = np.random.default_rng(m); s = lp(r.standard_normal(len(t)), 5, 1); s /= np.abs(s).max()
    F = f * (1 - .035 * np.exp(-t * 26)) * (1 + .006 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t / .3 - .5, 0, 1) + .002 * s); ph = 2 * np.pi * np.cumsum(F) / SR
    x = sum(np.sin(ph * k + .3 * k * k) / k ** .75 for k in range(1, 26) if f * k < 7500); z = np.tanh(1.6 * x) ; y = lp(x, 900) * .8 + .9 * bp(z, 700, 1500) + .35 * bp(z, 2100, 3600)
    return kenar(lp(y, 4800) * (1 - .15 * np.exp(-t * 6)), .025, .2)
def celesta(m, sure=2.0):
    f = hz(m); t = T(sure); y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d * (f / 700) ** .45) for k, a, d in ((1, 1, 2.6), (2.0, .16, 4), (4.0, .20, 9), (6.7, .05, 22)) if f * k < 15000)
    v = lp(np.random.default_rng(m).standard_normal(n_(.02)), 2200) * np.exp(-T(.02) * 260); koy(y, v, 0, .10); return kenar(y, .0012, .3)
def hepsi():
    O = {}; H = -20.0
    for i, (f, s) in enumerate((("triangle1_hit_mf_pt2", 2.2), ("triangle1_hit_pp", 2.0), ("triangle1_hit_mp_muted1", .5))): O[f"ucgen_{i}"] = duz(vur(f"varMetal/triangle/1/{f}.wav", s, 1, 900), H - 1, None, .0005, .5 if i < 2 else .12)
    for i in range(3): O[f"cingirak_{i}"] = duz(cingirak(1, 11 + i), H)
    for i, (f, o) in enumerate((("wood_click3_loud", 1.0), ("wood_click_ff_2", 1.0), ("wood_click3_loud", 1.26), ("wood_click_ff_2", 1.26))): O[f"blok_{i}"] = duz(vur(f"varWood/{f}.wav", .2, o, 500), H - 1)
    for i, f in enumerate(("maraca1", "maraca4", "maraca5")): O[f"marakas_{i}"] = duz(vur(f"varWood/{f}.wav", .22, 1, 1500), H - 1)
    for i, (f, s) in enumerate((("drums/bass/bdrum_muted_mf_1", .55), ("drums/bass/bdrum_muted_mp_1", .5))): O[f"davul_{i}"] = duz(vur(f + ".wav", s, 1.0, 45), H + 2, None, .0008, .2)
    for i, f in enumerate(("tenor_mf_1", "tenor_mf_4", "tenor_mf_2")): O[f"trampet_{i}"] = duz(vur(f"drums/tenor/tenor_lower/{f}.wav", .42, 1.25, 90), H, None, .0008, .15)
    for ad, k, m in (("G2", 55, 55), ("B2", 59, 59), ("D3", 62, 62), ("F#3", 66, 66), ("A3", 69, 69), ("C4", 72, 72), ("E4", 76, 76)):
        x, p = tonlu(f"Strings/Violin Section/susVib/VlnEns_susVib_{ad}_v1.wav", k, m, 3.8, .45, .3); O[f"keman_{m}"] = duz(hp(x, 140), H, None, .03, .35); print("keman", m, "ölçülen %.2f" % p)
    for ad, k, m in (("A2", 57, 57), ("D3", 62, 62), ("A3", 69, 69), ("E4", 76, 76)):
        x, p = tonlu(f"Strings/Violin Section/Spic/VlnEns_Spic_{ad}_v2_rr1.wav", k, m, .5, .2, .15); O[f"kesik_{m}"] = duz(hp(x, 140), H, None, .002, .2); print("kesik", m, "ölçülen %.2f" % p)
    for ad, k, m in (("C1", 36, 36), ("G1", 43, 43), ("A#1", 46, 48)):
        x, p = tonlu(f"Brass/F Horn/sus/MOHorn_sus_{ad}_v2_1.wav", k, m, 1.9, .3, .3); x = lp(x, 900) + .3 * bp(np.tanh(3 * tepe(x)), 150, 700) * np.abs(x).max(); O[f"tuba_{m}"] = duz(hp(x, 45), H + 1, None, .008, .3); print("tuba", m, "ölçülen %.2f" % p)
    for ad, k, m in (("D1", 38, 38), ("A1", 45, 45), ("C#2", 49, 50)):
        x, p = tonlu(f"Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_{ad}_v1_rr1.wav", k, m, 1.3, .1, .3); x = x + .25 * bp(np.tanh(4 * tepe(x)), 140, 900) * np.abs(x).max(); O[f"bas_{m}"] = duz(hp(x, 40), H + 1, None, .001, .4); print("bas", m, "ölçülen %.2f" % p)
    for ad, k, m in (("E3", 52, 52), ("B3", 59, 59), ("F4", 65, 65), ("C5", 72, 72)):
        x, p = tonlu(f"Strings/Harp/KSHarp_{ad}_mf.wav", k, m, 2.2, .1, .5); O[f"arp_{m}"] = duz(hp(x, 90), H, None, .001, .6); print("arp", m, "ölçülen %.2f" % p)
    for m in (67, 74): O[f"can_{m}"] = duz(elcani(m), H - 1, None, .001, .8)
    for m in (60, 65, 70): O[f"kazoo_{m}"] = duz(kazoo(m), H, None, .02, .25)
    for m in (74, 81, 88): O[f"celesta_{m}"] = duz(celesta(m), H - 1, None, .001, .4)
    return O
if __name__ == "__main__":
    O = hepsi(); D = {k: mp3("c_" + k, x, 64 if k.split("_")[0] in ("tuba", "bas", "davul", "kazoo") else 80) for k, x in O.items()}
    for k, x in O.items(): print(f"{k:12} {len(x) / SR:.2f} sn  {lufs(x, True):6.1f} LUFS  tepe {20 * np.log10(np.abs(x).max()):5.1f} dB")
    paket("calgilar.js", "SES_CALGI", D, "calgi.py yazar; elle değiştirme. Çalgı örnekleri (mp3, base64). Kaynaklar: ../KAYNAKLAR.md")
    if "--tayf" in sys.argv: tayf(sys.argv[sys.argv.index("--tayf") + 1], list(O.items()), kol=8)
