cd "$(dirname "$0")"; . "${VENV:-../venv}/bin/activate"; export PYTHONHASHSEED=0; k=$1
r(){ python $1 $2 $3 ../fr/$2 $k/4 >> ../work/final_$k.log 2>&1; }
r shots.py S1 720,1280,8; r shots.py S34 720,1280,8; r shots.py S6 648,1152,8; r shots.py S7 648,1152,8; r shots2.py S10 648,1152,6; r shots2.py S8 648,1152,6; r shots2.py S9 648,1152,8; r shots.py S2 648,1152,8; r shots.py S5 648,1152,8; r shots2.py S12 648,1152,8
echo DONE $k >> ../work/final_$k.log
