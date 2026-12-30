#!/bin/bash
# jobs.sh mode w h spp chunk step  : renders the whole film in small chunks, 4 at a time; existing final frames are skipped
cd "$(dirname "$0")"; mkdir -p ../fr/$1
../venv/bin/python - "$5" <<'P' > ../work/jobs_$1.txt
import sys; from film import SHOTS
c=int(sys.argv[1])
for n,s in SHOTS.items():
    N=s.f1-s.f0+s.pre+s.post
    for a in range(0,N,c): print(n,a,min(N,a+c))
P
xargs -a ../work/jobs_$1.txt -P 4 -L 1 sh -c '../venv/bin/python shoot.py $0 '"$1 $2 $3 $4"' 1 r$1:$2'"${6:+:$6}"' 2>&1 | grep -E "Error|line [0-9]+, in|build" | grep -v CUEW'
echo ALLDONE
