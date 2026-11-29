'use strict';
// Bounded p56 hash-target scan using the complete 512-bit algorithm set from
// tweqx/3301-hash-alarm (GPL-3.0), pinned by the companion workflow.
// Candidate corpus and byte/URL representations match archive_hash_preimage_scan.cjs.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const manifest = require('../resources/cicada2014-archive-hash-manifest.json');
const target = manifest.targetHex;
const HASH_ALARM_COMMIT = '50aa8953d2d3db6f16b773425205f856d43412a9';
const HASH_ALARM_REPO = 'https://github.com/tweqx/3301-hash-alarm';
const hashAlarmRoot = path.resolve(process.argv[2] || process.env.HASH_ALARM_DIR || '');
if (!hashAlarmRoot || !fs.existsSync(path.join(hashAlarmRoot, 'src', 'hashing_worker.js'))) {
  throw new Error('Pass the pinned 3301-hash-alarm checkout as argv[2] or HASH_ALARM_DIR');
}
if (!/^[0-9a-f]{128}$/.test(target)) throw new Error('Expected 512-bit lowercase-hex target');

const srcRoot = path.join(hashAlarmRoot, 'src');
const workerFile = path.join(srcRoot, 'hashing_worker.js');
global.require = require;
global.module = module;
global.exports = exports;
global.self = { location: { href: workerFile } };
global.__filename = workerFile;
global.__dirname = srcRoot;
global.postMessage = () => {};
global.importScripts = (...urls) => {
  for (const url of urls) {
    const filename = path.resolve(srcRoot, url);
    let source = fs.readFileSync(filename, 'utf8');
    if (path.basename(filename) === 'hashbox.js') {
      source += '\n;globalThis.__hashes = hashes; globalThis.__modes = modes; globalThis.__lp_hash = LP_hash;\n';
    }
    global.__filename = workerFile;
    global.__dirname = srcRoot;
    vm.runInThisContext(source, { filename });
  }
};
vm.runInThisContext(fs.readFileSync(workerFile, 'utf8'), { filename: workerFile });

async function initialiseHashers() {
  const modules = ['blake', 'md6', 'fnv512', 'sha3', 'streebog', 'grostl',
                   'jh', 'lsh', 'skein', 'cubehash', 'whirlpool'];
  const pending = modules.map(name => global[name] && global[name].ready)
    .filter(p => p && typeof p.then === 'function');
  await Promise.all(pending);
  const names = Array.from(global.__modes.all);
  if (names.length !== 18) throw new Error('Hash-alarm all-mode drift: expected 18 algorithms, got ' + names.length);
  if (global.__lp_hash !== target) throw new Error('Hash-alarm target mismatch');
  return names;
}

function digestAll(bytes, names) {
  global.__candidate = Buffer.from(bytes);
  const code = [
    '(() => {',
    '  const data = new Uint8Array(__candidate);',
    '  const matches = [];',
    '  for (const name of __modes.all) {',
    '    const h = __hashes[name];',
    '    const state = h.init();',
    '    h.update(state, data);',
    '    const digest = h.final(state);',
    '    h.cleanup(state);',
    '    const raw = typeof digest === "string" ? null : new Uint8Array(digest);',
    '    const hex = typeof digest === "string" ? digest.toLowerCase() :',
    '      Array.from(raw, b => b.toString(16).padStart(2, "0")).join("");',
    '    if (hex === __lp_hash) matches.push(name);',
    '    if (hex.length !== 128) throw new Error(name + " returned " + (hex.length * 4) + " bits, expected 512");',
    '  }',
    '  return matches;',
    '})()'
  ].join('\n');
  return vm.runInThisContext(code, { filename: 'hash-alarm-digest' });
}

function decodeV2OnionId(host) {
  const label = host.toLowerCase().replace(/\.onion$/, '');
  if (!/^[a-z2-7]{16}$/.test(label)) throw new Error('Not a v2 onion host: ' + host);
  const alphabet = 'abcdefghijklmnopqrstuvwxyz234567';
  let acc = 0, bits = 0;
  const out = [];
  for (const ch of label) {
    acc = (acc << 5) | alphabet.indexOf(ch);
    bits += 5;
    while (bits >= 8) {
      bits -= 8;
      out.push((acc >> bits) & 255);
      acc &= (1 << bits) - 1;
    }
  }
  if (out.length !== 10 || bits !== 0) throw new Error('Bad decoded v2 onion identifier: ' + host);
  return Buffer.from(out);
}

async function getFile(filename) {
  const url = 'https://raw.githubusercontent.com/' + manifest.sourceRepo + '/' +
    manifest.sourceCommit + '/' + filename.split('/').map(encodeURIComponent).join('/');
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
      if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + url);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)));
    }
  }
}

const report = {
  targetHex: target,
  hashAlarmRepo: HASH_ALARM_REPO,
  hashAlarmCommit: HASH_ALARM_COMMIT,
  license: 'GPL-3.0; external implementation is cloned at the pinned commit, not copied into this repository',
  algorithms: [],
  candidateCount: 0,
  digestEvaluations: 0,
  sourceFiles: [],
  periodHostList: null,
  hits: [],
  positiveControls: {},
  coverage: 'Raw archived 2014 files and documented newline variants; six literal forms for seven pinned v2 onion hosts; eight literal forms and decoded 10-byte identifiers for each unique host in the preserved 2014-09 stage11 period corpus; the preserved onion-2 256-byte stream in raw, hex-text, and resource-file forms; and the explicit Pastebin ID/URL forms reported in a 2016 Stack Exchange answer.'
};

async function main() {
  const algorithms = await initialiseHashers();
  report.algorithms = algorithms;

  // Independent positive controls for the three common algorithms also covered
  // by Node crypto. All candidates are hashed through streaming init/update/final,
  // avoiding the upstream one-shot Whirlpool wrapper defect.
  const abc = Buffer.from('abc', 'ascii');
  const controls = digestAll(abc, algorithms);
  const controlDigests = {};
  for (const name of ['sha512', 'sha3-512', 'blake2b']) {
    const h = global.__hashes[name];
    const state = h.init();
    h.update(state, new Uint8Array(abc));
    const digest = h.final(state);
    h.cleanup(state);
    const hex = typeof digest === 'string' ? digest.toLowerCase() :
      Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const nodeName = name === 'blake2b' ? 'blake2b512' : name;
    const expected = crypto.createHash(nodeName).update(abc).digest('hex');
    if (hex !== expected) throw new Error(name + ' positive control disagrees with Node crypto');
    controlDigests[name] = hex;
  }
  report.positiveControls = controlDigests;
  if (controls.length) throw new Error('Unexpected p56 target match for abc');

  function check(source, variant, bytes, kind) {
    const data = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
    const matches = digestAll(data, algorithms);
    report.candidateCount++;
    report.digestEvaluations += algorithms.length;
    if (matches.length) {
      const hit = {
        source, variant, kind, bytes: data.length,
        sha256: crypto.createHash('sha256').update(data).digest('hex'),
        algorithms: matches
      };
      report.hits.push(hit);
      console.log('MATCH ' + JSON.stringify(hit));
    }
  }

  for (const item of manifest.files) {
    const bytes = await getFile(item.path);
    if (bytes.length !== item.size) throw new Error('Archive size drift for ' + item.path);
    const source = {
      path: item.path,
      bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      variants: ['raw']
    };
    check(item.path, 'raw', bytes, 'blob');
    if (/\.(?:html(?:\.[0-9]+)?|asc|decoded|txt)$/.test(item.path)) {
      if (bytes.length && bytes.at(-1) === 10) {
        check(item.path, 'drop-final-LF', bytes.subarray(0, -1), 'blob');
        source.variants.push('drop-final-LF');
      }
      const text = bytes.toString('utf8');
      if (text.includes('\r\n')) {
        check(item.path, 'CRLF-to-LF', Buffer.from(text.replace(/\r\n/g, '\n'), 'utf8'), 'blob');
        source.variants.push('CRLF-to-LF');
      }
    }
    report.sourceFiles.push(source);
  }

  const pinnedForms = [
    ['bare-host', h => h],
    ['http', h => 'http://' + h],
    ['http-root', h => 'http://' + h + '/'],
    ['http-index', h => 'http://' + h + '/index.html'],
    ['https-root', h => 'https://' + h + '/'],
    ['https-index', h => 'https://' + h + '/index.html']
  ];
  for (const host of manifest.onionHosts) {
    for (const [variant, make] of pinnedForms) {
      const value = make(host);
      check(host, variant, Buffer.from(value, 'utf8'), 'url');
    }
    check(host, 'base32-decoded-10-byte-onion-id', decodeV2OnionId(host), 'blob');
  }

  // A 2016 Tor Stack Exchange answer makes an unverified Whirlpool/hash-lookup
  // claim involving Pastebin ID uRkNsGsa and filename uRkNsGsa.htm. Test only
  // the explicit identifier and ordinary URL forms; do not treat the claim as fact.
  const pastebinForms = [
    ['bare-filename', 'uRkNsGsa.htm'],
    ['bare-id', 'uRkNsGsa'],
    ['pastebin-http-file', 'http://pastebin.com/uRkNsGsa.htm'],
    ['pastebin-https-file', 'https://pastebin.com/uRkNsGsa.htm'],
    ['pastebin-http-id', 'http://pastebin.com/uRkNsGsa'],
    ['pastebin-https-id', 'https://pastebin.com/uRkNsGsa'],
    ['pastebin-http-raw', 'http://pastebin.com/raw/uRkNsGsa'],
    ['pastebin-https-raw', 'https://pastebin.com/raw/uRkNsGsa'],
    ['pastebin-https-download', 'https://pastebin.com/download/uRkNsGsa']
  ];
  for (const [variant, value] of pastebinForms) {
    check('2016 Tor Stack Exchange Pastebin lead', variant, Buffer.from(value, 'utf8'), 'url-or-identifier');
  }
  report.historicalPastebinLead = {
    source: 'https://tor.stackexchange.com/questions/3870/is-it-possible-to-find-a-tor-page-based-on-the-512-bit-hash',
    sourceDate: '2016-07-12',
    claim: 'An answer says a Whirlpool reverse-hash lookup surfaced a Pastebin account/file named uRkNsGsa.htm; the answer supplies no reproducible steps and a later commenter could not reproduce it.',
    testedForms: pastebinForms.map(x => x[0]),
    retrievedFileContent: false
  };

  const periodPath = 'resources/external/2014-09-stage11-period-onion-hosts.txt';
  const periodText = fs.readFileSync(path.resolve(__dirname, '..', periodPath), 'utf8');
  const periodBytes = Buffer.from(periodText, 'utf8');
  const periodLines = periodText.split(/\r?\n/).map(x => x.trim().toLowerCase()).filter(Boolean);
  const validLines = periodLines.filter(x => /^[a-z2-7]{16}\.onion$/.test(x));
  const hosts = [...new Set(validLines)];
  if (hosts.length !== 3173) throw new Error('Expected 3173 unique period hosts, got ' + hosts.length);
  check(periodPath, 'raw', periodBytes, 'blob');
  const periodForms = [
    ['bare-label', h => h.slice(0, -6)],
    ['host-onion', h => h],
    ['http', h => 'http://' + h],
    ['http-root', h => 'http://' + h + '/'],
    ['http-index', h => 'http://' + h + '/index.html'],
    ['https', h => 'https://' + h],
    ['https-root', h => 'https://' + h + '/'],
    ['https-index', h => 'https://' + h + '/index.html']
  ];
  for (const host of hosts) {
    for (const [variant, make] of periodForms) {
      const value = make(host);
      check(periodPath + ':' + host, variant, Buffer.from(value, 'utf8'), 'url');
    }
    check(periodPath + ':' + host, 'base32-decoded-10-byte-onion-id', decodeV2OnionId(host), 'blob');
    if (report.candidateCount % 1000 === 0) {
      console.log('PROGRESS ' + report.candidateCount + ' candidates / ' + report.digestEvaluations + ' digests');
    }
  }
  report.periodHostList = {
    path: periodPath,
    bytes: periodBytes.length,
    sha256: crypto.createHash('sha256').update(periodBytes).digest('hex'),
    nonemptyLines: periodLines.length,
    validLines: validLines.length,
    uniqueHosts: hosts.length,
    duplicateValidLines: validLines.length - hosts.length,
    pinnedHostOverlap: hosts.filter(h => manifest.onionHosts.includes(h)).length,
    forms: periodForms.map(x => x[0])
  };

  const onionPath = path.resolve(__dirname, '..', 'resources/2014-onion2-final-256byte-hex.txt');
  const onionText = fs.readFileSync(onionPath, 'utf8');
  const onionHex = onionText.trim();
  if (!/^[0-9a-f]{512}$/.test(onionHex)) throw new Error('Bad preserved onion-2 256-byte hex source');
  const onionBytes = Buffer.from(onionHex, 'hex');
  if (onionBytes.length !== 256) throw new Error('Onion-2 candidate is not 256 bytes');
  check('resources/2014-onion2-final-256byte-hex.txt', 'raw-256-byte-value', onionBytes, 'blob');
  check('resources/2014-onion2-final-256byte-hex.txt', 'lowercase-hex-ASCII', Buffer.from(onionHex, 'utf8'), 'blob');
  check('resources/2014-onion2-final-256byte-hex.txt', 'exact-resource-file-bytes', Buffer.from(onionText, 'utf8'), 'blob');

  report.result = report.hits.length ? 'MATCH' : 'NO_MATCH_IN_BOUNDED_CORPUS';
  report.generatedAt = new Date().toISOString();
  const output = path.resolve(process.argv[3] || 'p56-hash-alarm-full-algorithms.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  console.log('SUMMARY ' + JSON.stringify({
    result: report.result,
    algorithms: algorithms.length,
    candidates: report.candidateCount,
    digestEvaluations: report.digestEvaluations,
    sourceFiles: report.sourceFiles.length,
    periodHosts: hosts.length,
    hits: report.hits
  }));
  console.log('REPORT ' + output);
}

main().catch(error => {
  console.error('FATAL ' + (error.stack || error));
  process.exitCode = 1;
});
