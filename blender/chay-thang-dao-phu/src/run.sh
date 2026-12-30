#!/bin/bash
# run.sh mode w h spp step procs "shots"
cd "$(dirname "$0")"; mkdir -p ../fr/$1
echo ${7:-S01 S02 S03 S04 S05 S06 S07 S08 S09 S10 S11 S12 S13 S14 S15 S16 S17 S18 S19 S20 S21 S22 S23 S24} | tr ' ' '\n' | xargs -P $6 -I{} sh -c '../venv/bin/python shoot.py {} '"$1 $2 $3 $4"' 1 '"$5"' 2>&1 | grep -E "Error|line [0-9]+, in|build" | grep -v CUEW'
echo ALLDONE
