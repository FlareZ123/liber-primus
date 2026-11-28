# Cicada 2013 TCP server implementation: worked DH example (external historical reference)

**Kind:** independently preserved historical puzzle protocol/example, **not** original LP2 ciphertext, **not** a recorded live server transcript. Attribution to Cicada 3301 follows historical puzzle-archive consensus; this copy is not itself a PGP-authenticated original.

**Mirrors of original published protocol and implementation:**
- [Navin Pai GitHub Gist, archived 7 December 2013](https://gist.github.com/navinpai/7837596) (transcribes original `pastebin.com/CrRvGrkT`, but was created after the original deadline).
- [Scream314 2013 Cicada walkthrough / protocol mirror](https://github.com/scream314/cicada3301/blob/master/2013.md), independently includes the identical worked values and references Go/Python examples.

The specification's example under its **DH [p]** section is:

    C: DH 23
    S: 01 OK 5 8
    C: 19
    S: 03 DATA 2

**Literal interpretation from the published protocol:** modulus `p=23`; server-selected demonstration generator `g=5` and public exponentiation output `A=8`; client example public `B=19`; server-returned shared value `K=2`. The protocol explicitly says a real server **randomly selects** its base and secret per request, so none of these worked example values should be called a recovered live-session key.

**Mathematically inferred, not printed as secret data:** the smallest compatible private exponents are `a=6`, `b=15` for this example because `5^6 mod23=8`, `5^15 mod23=19`, `19^6 mod23=8^15 mod23=2`. These are reversible toy-example values, not recovered 2013 private secrets.

**Why in resources:** a fixed, independently older numerical operand for the p55 `3×3,5×5,3×3` characteristic-polynomial comparison in [provisional original-source study](../../im-results/lp2-p55-2014-square-core-determinant-fingerprint.md). Preserve source and interpretation boundaries; role assignment to p55 matrix values is retrospective and is not authenticated by this historic protocol alone.
