"""Düz söylenen nota adları → sesler/nota_duz.js     sh calistir.sh nota_duz.py
Anlatıcının "Do. Re. Mi. Fa. Sol. La. Si." kaydından heceler olduğu gibi kesilir: perdeye çekilmez, uzatılmaz. Oyunda varsayılan budur."""
from arac import *
from nota_adi import heceler, HAM, AD
if __name__ == "__main__":
    H = heceler(os.path.join(HAM, "dizi1.ara.wav")); assert len(H) == 7, "yedi hece bekleniyordu"; D = {}; hepsi = []
    for ad, h in zip(AD, H):
        x = kenar(hp(h, 90), .004, .04); x = x * db(-19 - lufs(x, True)); x = x * min(1, .8 / abs(x).max()); print(ad, f"{len(x) / SR:.2f} sn  {lufs(x, True):.1f} LUFS  tepe {20 * np.log10(abs(x).max()):.1f}")
        D[ad] = {"b": mp3("d_" + ad, x, 48, 24000)}; hepsi += [x, np.zeros(n_(.35))]
    yazwav("nota_duz", np.concatenate(hepsi)); paket("nota_duz.js", "SES_NOTA_DUZ", D, "nota_duz.py yazar; elle değiştirme. Anlatıcının düz söylediği nota adları (mp3, base64)")
