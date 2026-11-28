"""Director #3507: exact p26 codeword against the fixed p56 512-bit target.

Four source-frozen byte serializations only:
- uppercase ASCII/UTF-8 with single spaces
- lowercase ASCII/UTF-8 with single spaces
- title-case ASCII/UTF-8 with single spaces
- raw GP29 bytes [28,8,27,1,13]

Algorithms are exactly SHA-512, SHA3-512, BLAKE2b-512, pre-FIPS Keccak-512,
Skein-512-512, Streebog-512, and Whirlpool. No framing or search.
"""

from __future__ import annotations

import hashlib
import json
import subprocess

import gostcrypto
import skein
from Crypto.Hash import keccak

TARGET = (
    "36367763ab73783c7af284446c59466b4cd653239a311cb7116d4618dee09a84"
    "25893dc7500b464fdaf1672d7bef5e891c6e2274568926a49fb4f45132c2a8b4"
)

KAT_EMPTY = {
    "sha512": (
        "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce"
        "47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e"
    ),
    "sha3_512": (
        "a69f73cca23a9ac5c8b567dc185a756e97c982164fe25859e0d1dcc1475c80a6"
        "15b2123af1f5f94c11e3e9402c3ac558f500199d95b6d3e301758586281dcd26"
    ),
    "blake2b_512": (
        "786a02f742015903c6c6fd852552d272912f4740e15847618a86e217f71f5419"
        "d25e1031afee585313896444934eb04b903a685b1448b755d56f701afe9be2ce"
    ),
    "keccak512_pre_fips": (
        "0eab42de4c3ceb9235fc91acffe746b29c29a8c366b7c60e4e67c466f36a4304"
        "c00fa9caf9d87976ba469bcbe06713b435f091ef2769fb160cdab33d3670680e"
    ),
    "skein512_512": (
        "bc5b4c50925519c290cc634277ae3d6257212395cba733bbad37a4af0fa06af4"
        "1fca7903d06564fea7a2d3730dbdb80c1f85562dfcc070334ea4d1d9e72cba7a"
    ),
    "streebog512": (
        "8e945da209aa869f0455928529bcae4679e9873ab707b55315f56ceb98bef0a7"
        "362f715528356ee83cda5f2aac4c6ad2ba3a715c1bcd81cb8e9f90bf4c1c1a8a"
    ),
    "whirlpool": (
        "19fa61d75522a4669b44e39c1d2e1726c530232130d407f89afee0964997f7a7"
        "3e83be698b288febcf88e3e03c4f0757ea8964e59b63d93708b138cc42a66eb3"
    ),
}


def whirlpool(data: bytes) -> str:
    return subprocess.run(
        ["openssl", "dgst", "-provider", "legacy", "-whirlpool", "-binary"],
        input=data,
        capture_output=True,
        check=True,
    ).stdout.hex()


def digests(data: bytes) -> dict[str, str]:
    return {
        "sha512": hashlib.sha512(data).hexdigest(),
        "sha3_512": hashlib.sha3_512(data).hexdigest(),
        "blake2b_512": hashlib.blake2b(data, digest_size=64).hexdigest(),
        "keccak512_pre_fips": keccak.new(data=data, digest_bits=512).hexdigest(),
        "skein512_512": skein.skein512(data, digest_bits=512).hexdigest(),
        "streebog512": gostcrypto.gosthash.new("streebog512", data=data).hexdigest(),
        "whirlpool": whirlpool(data),
    }


def main() -> None:
    assert len(TARGET) == 128
    assert digests(b"") == KAT_EMPTY

    candidates = {
        "uppercase_utf8": b"THE DEVOTED ARE THE WAY",
        "lowercase_utf8": b"the devoted are the way",
        "titlecase_utf8": b"The Devoted Are The Way",
        "gp29_raw_bytes": bytes([28, 8, 27, 1, 13]),
    }

    rows = {}
    for name, data in candidates.items():
        values = digests(data)
        assert all(len(value) == 128 for value in values.values())
        rows[name] = {
            "byte_length": len(data),
            "bytes_hex": data.hex(),
            "digests": values,
            "matches_target": [algorithm for algorithm, value in values.items() if value == TARGET],
        }

    matches = [
        {"candidate": name, "algorithm": algorithm}
        for name, row in rows.items()
        for algorithm in row["matches_target"]
    ]
    assert matches == []

    print(json.dumps({
        "status": "PASS",
        "target": TARGET,
        "known_answer_tests": KAT_EMPTY,
        "candidate_phrase": "THE DEVOTED ARE THE WAY",
        "candidates": rows,
        "comparisons": len(candidates) * len(KAT_EMPTY),
        "exact_matches": matches,
        "decision": (
            "All 28 frozen full-digest comparisons miss. This rejects only the exact "
            "minimal p26-codeword-as-p56-page-body serializations and seven named digest families."
        ),
    }, indent=2))


if __name__ == "__main__":
    main()
