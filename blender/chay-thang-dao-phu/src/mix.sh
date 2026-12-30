# voice (tempo 1.08) + ducked foley -> audio/mix.wav, -14 LUFS
cd "$(dirname "$0")/../audio"; D=50.4167
ffmpeg -y -loglevel error -i edit.wav -af "atempo=1.08,aresample=48000,highpass=f=70,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=140:makeup=1.6,equalizer=f=3200:t=q:w=1:g=1.5,apad=whole_dur=$D,atrim=0:$D" -ac 1 -ar 48000 voice.wav
ffmpeg -y -loglevel error -i voice.wav -i fx.wav -filter_complex "[0:a]pan=stereo|c0=c0|c1=c0[v];[v]asplit[v1][v2];[1:a]volume=${1:-0}dB[f];[f][v2]sidechaincompress=threshold=0.05:ratio=2.2:attack=12:release=180:makeup=1[fd];[v1][fd]amix=inputs=2:normalize=0,atrim=0:$D,alimiter=limit=0.89:level=false[m]" -map "[m]" pre.wav
ffmpeg -y -loglevel error -i pre.wav -af "loudnorm=I=-14:TP=-1.2:LRA=11:linear=true" -ar 48000 mix.wav
for f in voice fx mix; do echo "$f $(ffmpeg -hide_banner -i $f.wav -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|LRA:|Peak:' | tail -3 | tr -s ' \n' ' ')"; done
