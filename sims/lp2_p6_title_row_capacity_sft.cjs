"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const grid = JSON.parse(fs.readFileSync(path.join(root, "resources/liber-primus/lp2-grid-256.json"), "utf8"));
const corpus = JSON.parse(fs.readFileSync(path.join(root, "resources/liber-primus/lp2-corpus.json"), "utf8"));
const mod = x => ((x % 29) + 29) % 29;
const tokens = grid.pages.flatMap(p => p.tokens);
const title = corpus.pages[6].indices.slice(71, 82);
const rows = [...title.slice(0,4), ...title.slice(5,9)];
assert.deepEqual(rows, [24,16,14,17,6,27,15,17]);

// Previously published candidate keys and independent companion sums.
// No claim of authenticated LP2 plaintext is made.
const keys = [[3,0,1],[25,5,26,2],[24,5],[19,14,18,15,17],
              [12,1,1,22],[20,7,7,7,13,4],[19,12,19,2,5],[20,20,12,6]];
const sigmas = [4,0,0,25,7,0,28,0];
assert.deepEqual(keys.map(k => mod(k.reduce((a,b)=>a+b,0))), sigmas);
assert.equal(rows[3], rows[7]);
const keyUnion = new Set([...keys[3], ...keys[7]]);
assert.equal(keyUnion.size, 8);
assert.equal(keys[3].length + keys[7].length, 9);
assert.equal(keys[3].some(x => keys[7].includes(x)), false);

const results = [];
for (const radix of [59,60]) {
    const alphabet = radix === 59 ? grid.alphabet.replace("f","") : grid.alphabet;
    const values = tokens.map(t => mod(alphabet.indexOf(t[0])*radix + alphabet.indexOf(t[1])));
    const repeated = values.slice(rows[3]*8, (rows[3]+1)*8);
    const distinct = new Set(repeated).size;
    assert.equal(distinct, radix === 59 ? 7 : 6);
    for (const sign of [1,-1]) {
        const blockHits = [0,0];
        let best = 0, full = 0;
        /** @param {number[]} order @param {number} mask */
        function visit(order,mask) {
            if (order.length === 8) {
                const hits = [0,0];
                for (let i=0; i<rows.length; i++) {
                    let sum=0;
                    for (let j=0;j<keys[i].length;j++) sum += sign*values[rows[i]*8+order[j]];
                    if (mod(sum) === sigmas[i]) hits[i>>2]++;
                }
                for (let block=0;block<2;block++) if (hits[block]===4) blockHits[block]++;
                best = Math.max(best,hits[0]+hits[1]);
                if (hits[0]+hits[1]===8) full++;
                return;
            }
            for(let col=0;col<8;col++) if(!(mask & (1<<col))) visit([...order,col],mask|(1<<col));
        }
        visit([],0);
        assert.deepEqual(blockHits,[0,0]);
        assert.equal(full,0);
        assert.equal(best,sign===1?2:3);
        results.push({radix,sign,repeated,distinct,blockHits,best,full});
    }
}
console.log(JSON.stringify({rows,keys,sigmas,keyUnion:[...keyUnion],results},null,2));
