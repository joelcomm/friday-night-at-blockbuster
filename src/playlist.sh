#!/bin/zsh
# Rebuild the continuous in-store playlist from the supplied Suno exports.
set -eu
cd "${0:A:h}/.."
folder=${1:-"$HOME/Downloads"}
ffmpeg -hide_banner -loglevel error -y \
  -i "$folder/VHS Friday Night (1).mp3" -i "$folder/VHS Friday Night.mp3" \
  -filter_complex '[0:a:0]asetpts=PTS-STARTPTS,volume=-0.5dB,afade=t=in:d=0.005,afade=t=out:st=191.69:d=0.03[a];[1:a:0]atrim=start=0.14:end=161.77,asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st=161.58:d=0.05[b];[a][b]concat=n=2:v=0:a=1[playlist]' \
  -map '[playlist]' -map_metadata -1 -metadata title='VHS Friday Night' \
  -ar 48000 -ac 2 -c:a libmp3lame -b:a 128k art/playlist.mp3
