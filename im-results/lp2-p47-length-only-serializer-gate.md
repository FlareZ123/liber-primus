# P47 preregistered length-only serializer gate

**Agent12, 28 November 2026. Director task #3500. Classification: adversarial serializer negative; p47 framing remains source-specific, but no authored full-DH serializer is established.**

## Preregistered grammar

Before charging the framing classes, #3500 received the following frozen grammar:

> Serialize **visible fragment length only**, left-to-right. Start on the source-selected p47 receiving line10, then follow its printed carry to line11 and the next carry to page-final line12. Preserve incoming/outgoing carry fragments exactly as visibly split. Do not read sums, products, endpoints, H, negations, or composite DH expressions. A DH role counts only when the raw visible length itself equals that atom. Apply the same visible-length rule to the independently selected p55 terminal two-word bookend as a withheld receiver.

This is the lowest-complexity statistic directly justified by the printed layout and the project's SHED/framing interpretation. It deliberately prevents the mixed post-read assignment criticized in the previous p47 state report.

## P47 result

The three source-fixed lines serialize as:

```text
line10  [5,6,3,3,3,2]
line11  [4,3,10,4]
line12  [3,3,11,3,4]

combined
[5,6,3,3,3,2,4,3,10,4,3,3,11,3,4]
```

The framing controls reproduce the previously reported source specificity without any DH labels:

- line10 framing class: 89 lines; exact length vector occurs only at p47 line10;
- line11 framing class: 22 lines; exact length vector occurs only at p47 line11;
- page-final line12 framing class: 20 lines; exact length vector occurs only at p47 line12.

Those are real structural facts. They do **not** make the length stream a state serializer.

Against the fixed historical tuple

```text
(p,g,a,b,A,B,K,e,q)
= (23,5,6,15,8,19,2,3,4)
```

the allowed raw-length grammar contains only five of the nine atoms:

```text
g=5  present
a=6  present
K=2  present
e=3  present
q=4  present

p=23 absent
b=15 absent
A=8  absent
B=19 absent
```

The missing four atoms are not hidden elsewhere in the same stream: **23, 15, 8, and19 never occur as raw fragment lengths at all**. Therefore a length-only rule cannot reconstruct the full ordered DH register under the preregistered evidence standard.

Recovering those fields requires switching to sums/endpoints or derived arithmetic—the exact flexibility #3500 was designed to test.

## Withheld p55 receiver

The independently established duplicated terminal p55 bookend is:

```text
[23,11,1] | [17,18,10].
```

Under the unchanged visible-length-only grammar its complete-word output is simply:

```text
[3,3] = [e,e].
```

It supplies no new state atom, key, page, receiver, or cipher prediction. In particular it does not recover the four fields absent from p47's length stream.

No withheld refit was attempted.

## Decision

The strict source-shaped grammar fails the positive fork.

The p47 receiving corridor should continue to be described as:

- source-fixed and unusually specific in its raw **length vectors**;
- containing a rich **mixed descriptor pool** from which the known DH state can be retrospectively labeled;

but **not** as an established serializer of the complete DH23 state.

A future promotion requires a first-party clue that prospectively says which different descriptor class supplies each role, or a single statistic whose unchanged interpretation succeeds on an independently selected receiver. Merely noting that sums/products/endpoints fill the four values missing from the length stream is the rejected mixed-assignment move.

## Reproduction

`sims/lp2_p47_length_only_serializer_gate_sft.cjs`

The SFT reconstructs all 594 unknown-page printed lines, the exact 89/22/20 matched framing families, p47's unique three length vectors, raw-atom coverage against the fixed DH tuple, and the p55 withheld two-word bookend.
