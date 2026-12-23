#!/bin/bash
# every diet, a few seeds: one line each with minutes per water
for s in ${1:-1 2}; do for d in herb carn omni; do timeout 250 node test/bot.mjs $d $s ${2:-10} ${3:-.75} > /tmp/bot_$d$s.txt 2>&1 & done; wait; done
for f in /tmp/bot_*; do head -1 $f | tr '\n' ' '; grep -oE '^[A-Z].{16} +[0-9.]+m deaths [0-9]+ extinct [0-9]+|boss [0-9]+s|STUCK.*|.*Error.*' $f | sed -E 's/^.{17} *([0-9.]+)m deaths ([0-9]+) extinct ([0-9]+)/| \1m d\2 x\3/;s/boss /b/' | tr '\n' ' '; tail -1 $f | grep -oE 'dna [0-9]+|shot x[0-9.]+' | tr '\n' ' '; echo; done
