# v4.30: crowd + crowd2 are the two voice-free bed layers (bulletin #81). v4.18: rebuilds src/snd-data.js from src/snd/*.m4a (run from src: python mksnd.py). The .m4a clips were cut from D:\Pigskin\sounds-src (see USED.txt).
import base64,os,struct
# v5.88: some clips on disk carry a 5.8 KB 'uuid' box (metadata a player ignores): it is left out, and the sample table's offset moves by its size
def clean(b):
    o=0;out=b'';cut=0
    while o<len(b):
        n,t=struct.unpack('>I4s',b[o:o+8]);n=n or len(b)-o
        if t==b'uuid':cut+=n
        else:out+=b[o:o+n]
        o+=n
    if cut:
        i=out.index(b'stco');c=struct.unpack('>I',out[i+8:i+12])[0]
        for k in range(c):
            p=i+12+4*k;out=out[:p]+struct.pack('>I',struct.unpack('>I',out[p:p+4])[0]-cut)+out[p+4:]
    return out
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'snd')
order=['crowd','crowd2','cheer','groan','roar','whistle','big0','big1','big2','thud0','thud1','thud2','slap','td']
out='/* v4.18: the recorded sounds (CC0; sources and licences in D:\\Pigskin\\sounds-src\\USED.txt), AAC mono 48 kbps, base64. Made by src/mksnd.py from src/snd/*.m4a; do not edit by hand. */\nconst SND_DATA={\n'
order+=[k for k in ['set','hut','hut2','hut3'] if os.path.exists(os.path.join(d,k+'.m4a'))]   # v4.92 (#206 B): optional SET / HUT voice clips; when present they replace the text-to-speech placeholder
out+=',\n'.join("%s:'%s'"%(k,base64.b64encode(clean(open(os.path.join(d,k+'.m4a'),'rb').read())).decode()) for k in order)+'};\n'
open(os.path.join(os.path.dirname(d),'snd-data.js'),'w').write(out)
