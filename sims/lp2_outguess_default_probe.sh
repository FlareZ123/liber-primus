#!/usr/bin/env bash
set -euo pipefail

OUTGUESS="${1:?usage: $0 /path/to/outguess [image-dir]}"
IMGDIR="${2:-resources/liber-primus}"
if [[ ! -x "$OUTGUESS" ]]; then
  echo "FAIL outguess binary not executable: $OUTGUESS" >&2
  exit 2
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Calibration: prove this binary can embed/retrieve with its default key.
printf 'LP2-OUTGUESS-CALIBRATION\n' > "$tmp/payload.txt"
cover="$(dirname "$OUTGUESS")/jpeg-6b-steg/testorig.jpg"
if [[ ! -f "$cover" ]]; then
  echo "FAIL missing bundled OutGuess/IJG calibration cover: $cover" >&2
  exit 2
fi
"$OUTGUESS" -d "$tmp/payload.txt" "$cover" "$tmp/cal.jpg" >"$tmp/cal-embed.log" 2>&1
"$OUTGUESS" -r "$tmp/cal.jpg" "$tmp/cal.out" >"$tmp/cal-read.log" 2>&1
cmp "$tmp/payload.txt" "$tmp/cal.out"
echo "CALIBRATION PASS bytes=$(wc -c < "$tmp/cal.out") sha256=$(sha256sum "$tmp/cal.out" | awk '{print $1}')"

valid=0
: > "$tmp/headers.txt"
for archive in $(seq -w 17 74); do
  img="$IMGDIR/$archive.jpg"
  out="$tmp/$archive.out"
  log="$tmp/$archive.log"
  if [[ ! -f "$img" ]]; then
    echo "FAIL missing $img" >&2
    exit 2
  fi

  set +e
  "$OUTGUESS" -r "$img" "$out" >"$log" 2>&1
  rc=$?
  set -e

  header=$(grep -oE 'Steg retrieve: seed: [0-9]+, len: [0-9]+' "$log" | tail -1 || true)
  if [[ -n "$header" ]]; then
    echo "$header" >> "$tmp/headers.txt"
  fi

  bytes=0
  sha="-"
  printable="-"
  entropy="-"
  if [[ -f "$out" ]]; then
    bytes=$(wc -c < "$out")
    if [[ "$bytes" -gt 0 ]]; then
      sha=$(sha256sum "$out" | awk '{print $1}')
      read -r printable entropy < <(python3 - "$out" <<'PY'
import math,pathlib,sys
b=pathlib.Path(sys.argv[1]).read_bytes()
pr=sum(1 for x in b if x in (9,10,13) or 32<=x<=126)/len(b)
counts=[0]*256
for x in b: counts[x]+=1
h=-sum((n/len(b))*math.log2(n/len(b)) for n in counts if n)
print(f"{pr:.6f} {h:.6f}")
PY
)
      valid=$((valid+1))
    fi
  fi

  first=$(tr '\n' ' ' < "$log" | tr -s ' ' | cut -c1-180)
  echo "PAGE archive=$archive physical=$((10#$archive-17)) rc=$rc bytes=$bytes sha256=$sha printable=$printable entropy=$entropy header=$header log=$first"
done

sort "$tmp/headers.txt" | uniq -c | sed 's/^/HEADER_COUNT /'
echo "SUMMARY pages=58 nonempty_outputs=$valid distinct_headers=$(sort -u "$tmp/headers.txt" | wc -l)"
