# joins frames, sound and captions: two versions, with and without captions
cd "$(dirname "$0")/../out"; N=chay-thang-dao-phu; T="${TTF:-../dl/pf/ttf}"; X="-c:v libx264 -preset medium -crf ${CRF:-23} -pix_fmt yuv420p -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest"
V="scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p"
ffmpeg -y -loglevel error -framerate 24 -i ../fr/out/%05d.jpg -i ../audio/mix.wav -vf "$V" $X $N-khong-chu.mp4 &
ffmpeg -y -loglevel error -framerate 24 -i ../fr/out/%05d.jpg -i ../audio/mix.wav -vf "$V,ass=../data/captions.ass:fontsdir=$T" $X $N.mp4 & wait
for f in $N $N-khong-chu; do echo "$f $(ffprobe -v error -select_streams v -count_packets -show_entries stream=width,height,nb_read_packets,r_frame_rate -show_entries format=duration,size -of csv=p=0 $f.mp4 | paste -s)"; done
