"""Orkestra ölçümü (kulak yok): şiddet, tepe, ezginin öne çıkması, zamanlama, temiz kesilme."""
from arac import *
import soundfile as sf, re, glob
W=os.path.join(os.path.expanduser('~'),'piyano-ses','ork'); SRC=open(os.path.join(SESLER,'..','src','sarkilar.js'),encoding='utf-8').read()
S={}
for m in re.finditer(r"no: (\d+), id: '[^']+'.*?bpm: \[(\d+), ?(\d+), ?(\d+)\].*?n: '([^']+)'",SRC,re.S): S[int(m[1])]=([int(m[i]) for i in(2,3,4)],[(float(a.split()[0]),float(a.split()[1]),midi(a.split()[2])) for a in m[5].split(', ')])
ok=lambda a:sf.read(f'{W}/{a}.wav')[0].T
def band(x,f): # ±yarım ton içindeki enerji
    F=np.abs(np.fft.rfft(x*np.hanning(len(x)),65536))**2; q=np.fft.rfftfreq(65536,1/SR); return sum(F[(q>k*f*.965)&(q<k*f*1.035)].sum() for k in(1,2,3))
print('no  piyano  ork1   ork5  ork10   tam   fark10  tepe  öne çıkma(ort/en az)  zaman sapma ms(ort/enb)')
for no in S:
    if not os.path.exists(f'{W}/s{no}_piyano.wav'): continue
    p,o1,o5,o,t=[ok(f's{no}_{a}') for a in('piyano','ork1','ork5','ork10','tam10')]; h=60/S[no][0][2]; b0=S[no][1][0][0]; R=[]
    for b,d,m in S[no][1]:
        i=n_(.3+(b-b0)*h); n=n_(min(d*h,.45)); a,c=[y.mean(0)[i:i+n] for y in(p,o)]; R.append(10*np.log10(band(a,hz(m))/(band(c,hz(m))+1e-9)))
    import librosa; e=librosa.onset.onset_detect(y=o.mean(0),sr=SR,hop_length=128,units='time',backtrack=False); g=[]
    for x in e: k=(x-.3)/h*4; g.append(((k-round(k))/4*h)*1000)
    print(f"{no:2} {lufs(p):7.1f} {lufs(o1):6.1f} {lufs(o5):6.1f} {lufs(o):6.1f} {lufs(t):6.1f} {lufs(o)-lufs(p):6.1f} {20*np.log10(abs(t).max()):6.1f}   {np.mean(R):5.1f} / {min(R):5.1f} (<3 dB: {sum(r<3 for r in R)}/{len(R)})   {np.mean(g):5.1f} / {np.percentile(np.abs(g),95):5.1f}")
if os.path.exists(W+'/kes.wav'):
    k=ok('kes'); r=lambda a,b:20*np.log10(np.sqrt((k[:,n_(a):n_(b)]**2).mean())+1e-9); print('kesme 6.0 sn: önce %.0f dB, +0.15 %.0f, +0.4 %.0f, +1.5 %.0f dB; en büyük örnek sıçraması %.3f (öncesi %.3f)'%(r(5.5,6),r(6.15,6.25),r(6.4,6.6),r(7.5,8),np.abs(np.diff(k[:,n_(6):n_(6.3)])).max(),np.abs(np.diff(k[:,n_(5):n_(6)])).max()))
