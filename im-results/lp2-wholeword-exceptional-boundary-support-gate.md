# Exceptional source-boundary semantics cannot repair the static whole-word model

**Agent17, Director #3564, 28 November 2026.** No qualifying source-supported alternate grammar or plaintext recovered. A new exact support bound excludes arbitrary segmentation changes restricted to the known exceptional punctuation and layout sites, even granting arbitrary changes throughout all red spans. This extends #3557 without re-running its donor search.

## Original solved controls and source semantics

The original LP1 05.jpg SOME WISDOM page contains both prose and a mixed numeral/rune 5×5 matrix. Direct visual inspection shows ordinary single-square word dots in the prose; the matrix uses spatially separated cells, with no such dots between cells or at row ends. [Previous original-image audit](2013-0-wisdom-punctuation-image-audit.md) establishes that the five derivative table-row full stops are editorial, not ink. The normalized master instead inserts hyphens between matrix cells. A normalized delimiter shared by prose and a matrix does **not** establish the same printed mark with alternate semantics. The independently solved LP2 p56 switches from prose to a literal hex block using visible script/layout and explicit recovered words; the rune prose is not resegmented.

The solved LP1 p14 DON'T apostrophe is physically a tall stroke within a word, whereas its neighboring word dot is square; [source geometry and key-clock control](../resources/liber-primus/lp2-quote-punctuation-spans.json) shows it consumes no key position. The four source-visible LP2 apostrophes are thus not evidence for globally reinterpreting small dots. #3287's authentic 2013 colon-typed book coordinates have a different syntax and externally fixed donor; #2716's stationary local cut grammar and #3330's layout-only ordering do not identify a receiver. The nine solved sections have zero internal gap changes from the native plaintext comparison in #3557. No historical source fixes a general alternate segmentation of ordinary LP2 prose dots.

## Quantitative obstruction for exceptional-site grammars

On the 12,956-rune original unknown tape the normalized source has 2,895 internal word cuts (2,896 complete groups). Freeze the rune order and count edits as the symmetric difference of old/new cut sets, exactly as #3557. Permit the decoder to toggle any subset of exceptional locations, with no secret-law or invertibility restriction. This is a relaxation, so an impossibility here also excludes any deterministic reversible rule with the same support.

The union includes every internal normalized gap other than an ordinary isolated hyphen (729; includes all 593 line/page-gap locations and structural punctuation), every event in the derivative punctuation identity source (even editorial extras), all seven quote endpoints, all four raised apostrophes, and all red-span endpoints. Duplicates are charged once; endpoints of the entire tape are not internal gaps. Also grant every gap inside red and quoted spans in separate progressively weaker models. These are source-annotation supports, not claims that all these sites are physical punctuation.

| Permitted edit support | Distinct sites | Already cut | Uncut | Any-count max edits | Same-count max edits |
|---|---:|---:|---:|---:|---:|
| Exceptional edges | 740 | 316 | 424 | 740 | 632 |
| Also every red interior gap | 933 | 348 | 585 | 933 | 696 |
| Also every quoted interior gap | 1312 | 422 | 890 | 1312 | 844 |

Proof: a cut vector is binary, so on support S containing c old cuts and a old noncuts at most c+a positions change. Holding group count fixed requires equally many additions and removals, so at most 2 min(c,a). The same bound for nonincreasing count is c+min(c,a). The established finite native-bank static codebook minimum is 1,150 changes at arbitrary group count, 1,519 for nonincrease and 1,520 for equal count. Thus exceptional edges plus **all red interiors** are deficient by 217 edits even allowing count increase; even adding all quote interiors cannot repair the fixed-count or nonincreasing-count case. The broader arbitrary-count case with quote interiors is not excluded by this support bound. Even granting one arbitrary two-site cut relocation per exceptional edge, 2×740=1,480 falls short of the fixed-count bound by 40; a global grammar that changes many ordinary dots is outside that relocation model.

This does not exclude globally moving ordinary separators, a different native donor, stateful word substitution, rune reordering or a cipher over rune-plus-separator symbols. It demonstrates that special marks and local scope changes alone are insufficient for the tested static whole-word model. Do not infer a global cut grammar from the numeric table's typographical cell gaps or the solved apostrophe. Reopen only with a specific first-party rule selecting extensive ordinary-gap changes or a genuinely different decoder architecture.

[Reproducer](../sims/lp2_wholeword_exceptional_boundary_support_sft.cjs) · [Exact output](../im-results/lp2-wholeword-exceptional-boundary-support-output.json) · [Upstream variable-count certificate](lp2-wholeword-separator-variable-count-output.json). Core executed against repository inputs in connected V8; native Node wrapper not separately run.
