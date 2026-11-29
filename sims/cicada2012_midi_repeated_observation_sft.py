"""Offline repeated-observation audit. Run from repo root (Python, mido installed)."""
import argparse
import base64
import hashlib
import json
import re
import zlib
from collections import defaultdict
from io import BytesIO
from pathlib import Path

import mido


def audit(source: str) -> dict:
    # Preserve the already authenticated signed MIDI, rather than assuming that
    # visually similar score copies are independent encipherments.
    armor = source.split('- -----BEGIN PGP MESSAGE-----', 1)[1].split('- -----END PGP MESSAGE-----', 1)[0]
    armored = armor.split('\n\n', 1)[1].split('\n=', 1)[0]
    compressed = base64.b64decode(armored, validate=False)
    assert compressed[:2] == b'\xa3\x01'  # old-format compressed packet, ZIP
    expanded = zlib.decompress(compressed[2:], -15)
    start = expanded.index(b'MThd')
    midi = expanded[start:start + 10889]
    digest = hashlib.sha256(midi).hexdigest()
    assert digest == 'e6c5b86bb1a95f1a2239237eaf9d060ba708f07d46ffe8c4bce4fca06a5c529c'
    chorus = source.split('Let the Chorus be your guide to the depths :', 1)[1].split('Good luck.', 1)[0]
    clear = ''.join(re.findall('[A-Z]', chorus.upper()))
    assert len(clear) == 238 and len(set(clear)) == 23
    track = mido.MidiFile(file=BytesIO(midi)).tracks[2]
    off = [x for x in track if x.type == 'note_off']
    assert len(off) == 714
    blocks = [off[i:i + 238] for i in range(0, 714, 238)]
    pairs = [[(x.note, x.time) for x in block] for block in blocks]
    mapping = defaultdict(set)
    for pair, symbol in zip(pairs[0], clear, strict=True):
        mapping[pair].add(symbol)
    assert len(mapping) == 23 and all(len(s) == 1 for s in mapping.values())
    assert len(set.union(*mapping.values())) == 23
    decoded = [''.join(next(iter(mapping[p])) for p in copy) for copy in pairs]
    assert decoded == [clear] * 3
    full = [sum(x == y for x, y in zip(blocks[0], block, strict=True)) for block in blocks]
    assert full == [238, 238, 238]
    hashes = [hashlib.sha256(json.dumps(copy, separators=(',', ':')).encode()).hexdigest() for copy in pairs]
    return {
        'midi_sha256': digest, 'chorus_letters': len(clear), 'distinct_letters': len(set(clear)),
        'note_offs': len(off), 'per_copy_pairs_sha256': hashes,
        'full_note_off_record_equalities_to_copy1': full,
        'exact_plaintext_reconstruction_per_copy': [len(x) for x in decoded],
        'new_pair_letter_constraints_copy2_and_copy3': [len(set(copy) - set(pairs[0])) for copy in pairs[1:]],
        'missing_alphabet_letters_in_all_three_copies': sorted(set('ABCDEFGHIJKLMNOPQRSTUVWXYZ') - set(clear)),
        'scope': 'Same encoded chorus repeated under one deterministic carrier code; not independently missing-symbol observations.'
    }


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--source', type=Path, default=Path('resources/historical/cicada2012-midi-email.asc'))
    print(json.dumps(audit(ap.parse_args().source.read_text(encoding='utf-8')), indent=2))
