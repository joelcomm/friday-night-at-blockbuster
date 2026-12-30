#!/bin/zsh
# Optional offline Kokoro render. Dependencies and weights are cached separately.
set -eu
cd "${0:A:h}/../.cache/speech"
node ../../src/voices.mjs
cp pa[0-9][0-9].mp3 rosa.mp3 ben.mp3 lucy.mp3 andre.mp3 dave.mp3 hello.mp3 close.mp3 promo.mp3 special.mp3 thanks.mp3 phone.mp3 mike.mp3 jen.mp3 marcus.mp3 amy.mp3 ../../art/
