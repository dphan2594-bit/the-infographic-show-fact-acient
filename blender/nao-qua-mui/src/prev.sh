# usage: prev.sh "S1 S2" step -> parallel low-res previews, one contact sheet per shot
cd "$(dirname "$0")"; . "${VENV:-../venv}/bin/activate"
F=${3:-shots.py}; for s in $1; do rm -rf ../work/pv_$s; (timeout 250 python $F $s 252,448,8 ../work/pv_$s 0/1 $2 2>&1 | grep -E '^F|Error|line |assert' | tail -4) & done; wait
python - $1 <<'P'
import sys,glob; from PIL import Image
for s in sys.argv[1:]:
    f=sorted(glob.glob(f'../work/pv_{s}/*.png')); a=[Image.open(x).convert('RGB') for x in f]
    if not a: print('none',s); continue
    W=Image.new('RGB',(252*len(a),448)); [W.paste(x,(252*i,0)) for i,x in enumerate(a)]; W.save(f'../work/pv_{s}.png'); print(s,len(a))
P
