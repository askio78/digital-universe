#!/usr/bin/env bash
set -euo pipefail
shots="${1:-dist/frames}"
output="${2:-dist/Youlin.mp4}"
ffmpeg -hide_banner -nostdin -loglevel warning -y -framerate 24 -start_number 0 \
  -i "$shots/%04d.png" -i dist/Youlin.wav \
  -filter:a "volume=-5.4dB" -c:v libx264 -preset medium -crf 15 \
  -pix_fmt yuv420p -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -colorspace bt709 -color_trc bt709 -color_primaries bt709 -threads 2 \
  -c:a aac -b:a 192k -ar 48000 -t 24 -movflags +faststart \
  -metadata title="游鳞 · 机械锦鲤" "$output"
ffprobe -hide_banner -loglevel error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels -of json "$output"
ffmpeg -v error -i "$output" -f null -
