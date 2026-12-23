import glob, os; from PIL import Image
R='/home/claude/dd/raw/'; A='/home/claude/dd/game/src/assets/'; names=sorted({os.path.basename(f)[:-7] for f in glob.glob(R+'*_[0-9][0-9].png')}); tot=0
for n in names:
    fs=sorted(glob.glob(R+n+'_*.png')); im=[Image.open(f).convert('RGBA') for f in fs]; s=im[0].width; m=Image.new('RGBA',(s*len(im),s)); [m.paste(x,(i*s,0)) for i,x in enumerate(im)]; m.save(A+n+'.webp',quality=86,method=6,alpha_quality=92); tot+=os.path.getsize(A+n+'.webp')
if os.path.exists('/home/claude/dd/board.png'): Image.open('/home/claude/dd/board.png').convert('RGB').save(A+'board.webp',quality=86,method=6)
open('/home/claude/dd/game/src/sheets.js','w').write(''.join(f"import {n} from './assets/{n}.webp';\n" for n in names)+'export const SHEETS = { '+', '.join(names)+' };\n'); print(len(names),'sheets',tot//1024,'KB')
