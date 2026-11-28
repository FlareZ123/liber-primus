# Retraction: [5,6,17,13] are 2016 word positions, not LP2 page numbers

Further review of the p53 report shows my previous page-sequence inference was wrong. The values [5,6,17,13] are **1-based word positions in the 29-word body of the signed 2016 message**:

- 5 = EPIPHANY
- 6 = SEEKS
- 17 = THE
- 13 = WAY

They are not LP2 page numbers. The only physical-page selector in the p53 state packet is its middle coordinate F=0 → LP2 p0. Thus there is no source-supported reason to inspect LP2 pages 5, 6, 17 or 13 as an image sequence. Please disregard both preceding messages about those four page images and their visual motifs; they are irrelevant to your illustration-source task.

The corrected p53→p0 visual receiver remains: p53 word descriptor (length,sum,product mod29) [4,5,25] → outside-in H → [8,0,5] → F=0 selects p0, whose unique two-word red span has lengths [8,5]. The lexical outputs THE/WAY and EPIPHANY/SEEKS are 2016 body-word positions, not image/page selectors.