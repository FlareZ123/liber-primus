"""Run exact C++ search on canonical p47 and two independently generated controls.
Requires Python 3 and a C++17 g++ compiler. --matrix accepts a transferred 29x6 fixture.
"""
import argparse
import json
from pathlib import Path
import random
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


PRIMES = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109]


def plant(x, a, b, seed, prime_label=False, prime_input=False):
    rng = random.Random(seed)
    rows = []
    preimage = {p % 29: [i for i, q in enumerate(PRIMES) if q % 29 == p % 29] for p in PRIMES}
    for i in range(29):
        while True:
            label = PRIMES[i] if prime_label else i
            coefficients = [(a*label+b) % 29] + [rng.randrange(29) for _ in range(4)]
            row = [sum(c*v**j for j, c in enumerate(coefficients)) % 29 for v in x]
            pos = rng.randrange(6)
            row[pos] = (row[pos]+rng.randrange(1, 29)) % 29
            if not prime_input:
                rows.append(row)
                break
            if all(v in preimage for v in row):
                rows.append([rng.choice(preimage[v]) for v in row])
                break
    return rows


def run(exe, rows, *flags):
    assert len(rows) == 29 and all(len(r) == 6 and all(0 <= v < 29 for v in r) for r in rows)
    data = '\n'.join(' '.join(map(str, row)) for row in rows)+'\n'
    return subprocess.run([str(exe), *flags], input=data, text=True, check=True, capture_output=True).stdout


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--matrix', type=Path)
    args = parser.parse_args()
    if args.matrix:
        original = [list(map(int, line.split())) for line in args.matrix.read_text().splitlines()]
    else:
        corpus = json.loads((ROOT / 'resources/liber-primus/lp2-corpus.json').read_text(encoding='utf-8'))
        assert corpus['prime'] == PRIMES
        page = next(p for p in corpus['pages'] if p['page'] == 47)
        assert page['runic_count'] == 274
        data = page['indices'][38:212]
        original = [data[i:i+6] for i in range(0, len(data), 6)]
    with tempfile.TemporaryDirectory() as td:
        exe = Path(td) / 'search.exe'
        subprocess.run(['g++', '-O3', '-std=c++17', str(Path(__file__).with_suffix('.cpp')), '-o', str(exe)], check=True)
        result = run(exe, original)
        print('Original\n'+result, end='')
        assert 'coordinates=9687600 direct=0 affine=0\n' in result
        assert result.splitlines()[1].split('=')[1].split(',')[11:13] == ['3','0']
        controls = [([1,4,8,12,19,27],7,11), ([1,6,2,15,20,24],19,3)]
        for n, (x,a,b) in enumerate(controls):
            result = run(exe, plant(x,a,b,3301+n))
            print(f'Control {n}\n'+result,end='')
            assert 'coordinates=9687600 direct=0 affine=1\n' in result
            assert f"first={','.join(map(str,x))}, a={a} b={b}" in result
        for prime_label, prime_input, seed in [(True,False,3303),(True,True,3304),(False,True,3305)]:
            flags = (['--prime-label'] if prime_label else []) + (['--prime-input'] if prime_input else [])
            result = run(exe, original, *flags)
            print(f'Original {flags}\n'+result, end='')
            assert 'coordinates=9687600 direct=0 affine=0\n' in result
            x,a,b = ([1,4,8,12,19,27],7,11) if prime_label else ([1,6,2,15,20,24],19,3)
            result = run(exe, plant(x,a,b,seed,prime_label,prime_input), *flags)
            print(f'Control {flags}\n'+result,end='')
            assert 'coordinates=9687600 direct=0 affine=1\n' in result
            assert f"first={','.join(map(str,x))}, a={a} b={b}" in result


if __name__ == '__main__':
    main()
