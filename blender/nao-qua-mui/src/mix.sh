# voice + ducked fx -> mix.wav at -14 LUFS
cd "$(dirname "$0")/../audio"
ffmpeg -y -loglevel error -i voice.wav -i fx.wav -filter_complex "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=37.95[v];[v]asplit[v1][v2];[1:a]volume=${1:-4}dB[f];[f][v2]sidechaincompress=threshold=0.03:ratio=3:attack=15:release=220:makeup=1[fd];[v1][fd]amix=inputs=2:normalize=0,atrim=0:37.95,alimiter=limit=0.89:level=false[m]" -map "[m]" pre.wav
ffmpeg -y -loglevel error -i pre.wav -af "loudnorm=I=-14:TP=-1.2:LRA=11:linear=true" -ar 48000 mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|LRA:|Peak:' | tail -3
