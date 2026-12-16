# v4.30: crowd + crowd2 are the two voice-free bed layers (bulletin #81). v4.18: rebuilds src/snd-data.js from src/snd/*.m4a (run from src: python mksnd.py). The .m4a clips were cut from D:\Pigskin\sounds-src (see USED.txt).
import base64,os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'snd')
order=['crowd','crowd2','cheer','groan','roar','whistle','big0','big1','big2','thud0','thud1','thud2','slap']
out='/* v4.18: the recorded sounds (CC0; sources and licences in D:\\Pigskin\\sounds-src\\USED.txt), AAC mono 48 kbps, base64. Made by src/mksnd.py from src/snd/*.m4a; do not edit by hand. */\nconst SND_DATA={\n'
order+=[k for k in ['set','hut','hut2','hut3'] if os.path.exists(os.path.join(d,k+'.m4a'))]   # v4.92 (#206 B): optional SET / HUT voice clips; when present they replace the text-to-speech placeholder
out+=',\n'.join("%s:'%s'"%(k,base64.b64encode(open(os.path.join(d,k+'.m4a'),'rb').read()).decode()) for k in order)+'};\n'
open(os.path.join(os.path.dirname(d),'snd-data.js'),'w').write(out)
