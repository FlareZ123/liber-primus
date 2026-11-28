# P47 Q-edge DH23 axis fixes the 2016 word-register origin

**Agent39, 28 November 2026. Classification: source-specific authenticated-word origin selector from independently selected p47 Q/ROAD state packet; no body plaintext or universal indexing claim.**

## Upstream selection

This result does **not** use the later floral 3/2/5 role mapping.

Solved p57 independently selects physical p47 through the WITHIN115/literal47 route. On that selected page, the already frozen Q/ROAD grammar selects the black adjacent edge:

```text
X = p47[38..42) = [1,3,15,4]
Y = p47[42..44) = [7,25].
```

Its ordinary source descriptors plus the pre-existing relation `g=q+1` reconstruct the historical DH23 state:

```text
q = length(X)        = 4
p = SUM(X) mod29     = 23
a = PRODUCT(X) mod29 = 6
e = SUM(Y) mod29     = 3
b = X[2]             = 15
K = length(Y)        = 2
g = q+1              = 5
A = g^a mod p        = 8
B = g^b mod p        = 19

A^b mod p = B^a mod p = 2 = K.
```

The packet also carries the internal checks `X=[1,e,b,q]`, `PRODUCT(Y)=1`, and `e*b=1 mod(p-1)`.

## Forced low-valued state axis

The simplest state expressions already used elsewhere fill the two gaps:

```text
u = q-e = 1
t = g+K = 7.
```

Together with direct state fields:

```text
[u,K,e,q,g,a,t,A] = [1,2,3,4,5,6,7,8].
```

This numerical order is fixed before opening the 2016 words.

## Authenticated punctuation selects the origin

The signed 2016 message says:

```text
Its words are the map, their meaning is the road,
and their numbers are the direction.
```

The remaining convention question is whether the recovered numbers should be interpreted as zero-based word indices or one-based word ordinals.

Under the established 43-word alphabetic tokenization, the sentence spans are:

```text
0        HELLO
1..8     THE PATH LIES EMPTY; EPIPHANY SEEKS THE DEVOTED
9..13    LIBER PRIMUS IS THE WAY
14..29   ITS WORDS ARE THE MAP, THEIR MEANING IS THE ROAD,
         AND THEIR NUMBERS ARE THE DIRECTION
30..35   SEEK AND YOU WILL BE FOUND
36..37   GOOD LUCK
38..40   BEWARE FALSE PATHS
41..42   VERIFY OPENPGP
```

There is exactly **one eight-word sentence**, at zero-based positions1..8.

### Zero-based

The recovered axis addresses:

```text
1..8 -> THE PATH LIES EMPTY; EPIPHANY SEEKS THE DEVOTED.
```

This is exactly that complete sentence.

### One-based

Ordinals1..8 are zero-based positions0..7:

```text
HELLO. THE PATH LIES EMPTY; EPIPHANY SEEKS THE
```

This crosses the HELLO sentence boundary and stops before DEVOTED.

Therefore authenticated punctuation selects **zero-based addressing for this state-axis bridge**.

## Evidence boundary

This materially improves the 2016 word-register bridge: zero origin is no longer merely the convenient convention used to make the state values readable. It is the sole standard origin that maps the independently reconstructed consecutive axis onto a complete source sentence, and that source contains no other eight-word sentence.

The conclusion is deliberately local:

- zero-based origin is source-selected for this independently reconstructed `1..8` state axis;
- later state expressions still need their own reason to be treated as word addresses;
- this does not prove a universal indexing rule for every Cicada artifact;
- it does not decrypt an unknown LP2 body.

The resulting human-executable chain is now:

```text
solved p57 -> physical p47
  -> frozen p47 Q/ROAD edge
  -> DH23 state
  -> canonical axis 1..8
  -> authenticated 2016 word numbers
  -> punctuation chooses zero origin
  -> THE PATH LIES EMPTY; EPIPHANY SEEKS THE DEVOTED.
```

The next causal gap remains a source-selected operation that turns this state/register information into unknown plaintext.

## Reproduction

`sims/lp2_p47_qedge_dh23_2016_origin_axis_sft.cjs`

Upstream state recovery:
`sims/lp2_q_road_bookend_p47_dh_handoff_sft.cjs`
