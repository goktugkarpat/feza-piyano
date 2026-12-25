"""Şarkılı nota adları → sesler/nota_adi.js     sh calistir.sh nota_adi.py
Anlatıcının "Do. Re. Mi. Fa. Sol. La. Si." kaydından heceler kesilir; ünlü kısmı o notanın gerçek perdesine çekilip uzatılır (perde uyumlu parça ekleme, PSOLA): ses rengi aynı kalır."""
from arac import *
import soundfile as sf, librosa
HAM = os.environ.get("PIYANO_SES") or os.path.join(os.path.expanduser("~"), "piyano-ses", "ham")
AD = ["do", "re", "mi", "fa", "sol", "la", "si"]; NOTALAR = [("F3", 3), ("G3", 4), ("A3", 5), ("B3", 6), ("C4", 0), ("D4", 1), ("E4", 2), ("F4", 3), ("G4", 4), ("A4", 5)]
def heceler(yol):
    x, sr = librosa.load(yol, sr=SR); n = n_(.01); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)]); d = 20 * np.log10(e / e.max() + 1e-6) > -34
    B = []; i = 0
    while i < len(d):
        if d[i]:
            j = i
            while j < len(d) and d[j:j + 9].any(): j += 1
            if j - i > 8: B.append((max(0, i - 3) * n, min(len(x), (j + 3) * n)))
            i = j
        i += 1
    return [x[a:b] for a, b in B]
def soyle(x, m, sure=.62):
    f0, sesli, _ = librosa.pyin(x, fmin=120, fmax=480, sr=SR, frame_length=2048, hop_length=256); v = np.where(sesli)[0]
    a, b = v[0] * 256, v[-1] * 256; f = np.interp(np.arange(len(x)), v * 256, f0[v]); on = x[:a]    # on: ünsüzün sessiz başı (f, s) olduğu gibi kalır
    P = [a + int(np.argmax(x[a:a + int(SR / f[a])]))]                                              # perde işaretleri
    while True:
        T0 = int(SR / f[min(P[-1], len(x) - 1)]); c = P[-1] + T0; q = max(2, T0 // 6)
        if c + q >= b: break
        P.append(c - q + int(np.argmax(x[c - q:c + q])))
    P = np.array(P); hedef = hz(m); u = n_(sure); y = np.zeros(a + u + n_(.12)); y[:a] = on; t = 0.0; i0 = min(len(P) - 2, max(3, int(len(P) * .30))); i1 = max(i0 + 1, int(len(P) * .72)); bas = P[i0] - P[0]; son = P[-1] - P[i1]
    while t < u:   # başı ve sonu olduğu hızda, ortası yumuşakça ileri geri uzatılır
        if t < bas: kay = P[0] + t
        elif t > u - son: kay = P[i1] + (t - (u - son))
        else: w = P[i1] - P[i0]; g = (t - bas) % (2 * w); kay = P[i0] + (g if g < w else 2 * w - g)
        k = int(np.argmin(np.abs(P - kay))); c = P[k]; T0 = int(SR / f[c]); L = min(T0, c, len(x) - c - 1); gr = x[c - L:c + L] * np.hanning(2 * L); s = t / SR; fh = hedef * (1 + .0055 * np.sin(2 * np.pi * 5.3 * s) * np.clip((s - .22) / .15, 0, 1)) * (1 - .03 * np.exp(-s * 30))
        z = a + int(t); i = z - L; g0 = max(0, -i); m1 = min(len(gr), len(y) - i); y[i + g0:i + m1] += gr[g0:m1] * (hedef / f[c]) ** -.0; t += SR / fh
    y[:a] *= min(1, .9); z = np.ones(len(y)); z[a + u - n_(.16):a + u] = np.cos(np.linspace(0, np.pi / 2, n_(.16))); z[a + u:] = 0; y = y[:a + u] * z[:a + u]; y = hp(y, 110); return kenar(y * db(-19 - lufs(y, True)), .004, .03), a / SR
if __name__ == "__main__":
    ad = [a for a in sys.argv[1:] if a.endswith(".wav")] or [os.path.join(HAM, "dizi1.ara.wav")]; H = heceler(ad[0]); print("hece", len(H), ["%.2f" % (len(h) / SR) for h in H]); assert len(H) == 7, "yedi hece bekleniyordu"
    D = {}; hepsi = []
    for key, i in NOTALAR:
        m = midi(key); x, a = soyle(H[i], m); p = librosa.pyin(x[n_(a + .05):], fmin=100, fmax=700, sr=SR)[0]; o = float(np.nanmedian(librosa.hz_to_midi(p))); print(f"{key} {AD[i]:3} hedef {m} ölçülen {o:.2f} fark {100 * (o - m):+.0f} sent  {len(x) / SR:.2f} sn {lufs(x, True):.1f} LUFS tepe {20 * np.log10(abs(x).max()):.1f}"); D[key] = {"b": mp3("n_" + key, x, 48, 24000), "a": round(a, 3)}; hepsi += [x, np.zeros(n_(.35))]
    yazwav("nota_dizi", np.concatenate(hepsi)); paket("nota_adi.js", "SES_NOTA", D, "nota_adi.py yazar; elle değiştirme. Şarkılı nota adları (mp3, base64); a: ünlünün başladığı an (sn)")
