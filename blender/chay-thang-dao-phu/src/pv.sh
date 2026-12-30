#!/bin/bash
# pv.sh "shots" sel  -> ../work/p1.png ../work/p2.png
cd "$(dirname "$0")"; ./prev.sh "$1" "$2"; n=$(ls ../fr/pv/*.png | wc -l); rm -f ../work/p1.png ../work/p2.png
../venv/bin/python grid.py ../work/p1.png 6 480 $(ls ../fr/pv/*.png | head -12); [ $n -gt 12 ] && ../venv/bin/python grid.py ../work/p2.png 6 480 $(ls ../fr/pv/*.png | tail -n +13)
