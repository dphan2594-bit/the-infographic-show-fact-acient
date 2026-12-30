#!/bin/bash
# prev.sh "S01 S02" u0,.5,1  -> contact sheet
cd "$(dirname "$0")"; rm -rf ../fr/pv; mkdir -p ../fr/pv
echo $1 | tr ' ' '\n' | xargs -P 4 -I{} sh -c '../venv/bin/python shoot.py {} pv ${W:-270} ${H:-480} ${SPP:-6} 1 '"$2"' 2>&1 | grep -E "Error|line [0-9]+, in|build" | grep -v CUEW'
