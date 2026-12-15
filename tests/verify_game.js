'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const GAME_DIR = path.join(ROOT, 'CarefulDetective', 'Resources', 'Game');
const JS_FILES = [
  'js/bridge.js',
  'js/audio.js',
  'js/storage.js',
  'js/art.js',
  'js/data_math.js',
  'js/data_chinese.js',
  'js/data_english.js',
  'js/data_cases.js',
  'js/app.js'
];

// Create minimal sandbox simulating browser window
const store = {};
const sandbox = {
  console,
  Math,
  Date,
  JSON,
  Set,
  Number,
  String,
  Boolean,
  Array,
  Object,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  localStorage: {
    getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;

console.log('1. Syntax & sandbox loading check for all JS modules...');
for (const rel of JS_FILES) {
  const full = path.join(GAME_DIR, rel);
  const src = fs.readFileSync(full, 'utf8');
  vm.runInNewContext(src, sandbox, { filename: rel });
  console.log('   OK:', rel);
}

const CD = sandbox.CD;
assert(CD && CD.Bridge && CD.Audio && CD.Storage && CD.Art && CD.MathData && CD.ChineseData && CD.EnglishData && CD.CasesData && CD.App, 'All CD namespaces must exist');

// Helper: verify ruby pinyin syntax & balanced [[...]] brackets
function verifyRubyText(str, context) {
  if (!str) return;
  const openTrap = (str.match(/\[\[/g) || []).length;
  const closeTrap = (str.match(/\]\]/g) || []).length;
  assert.strictEqual(openTrap, closeTrap, `Unbalanced [[ ]] in ${context}: ${str}`);
  const rendered = CD.Art.renderRuby(str, true);
  assert(!rendered.includes('[['), `Unprocessed [[ in ${context}`);
  assert(!rendered.includes(']]'), `Unprocessed ]] in ${context}`);
  const stripped = CD.Art.stripRuby(str);
  assert(!stripped.includes('[['), `Strip failed in ${context}`);
  assert(stripped.length > 0, `Empty stripped text in ${context}`);
}

function verifyQuestion(q, ctx) {
  assert(q && q.id && q.subject && q.badge && q.hint, `Missing required metadata in ${ctx}`);
  verifyRubyText(q.promptRuby, ctx + '.prompt');
  verifyRubyText(q.passageRuby, ctx + '.passage');

  if (q.kind === 'choice' || q.kind === 'sign_trap' || q.kind === 'clock' || q.kind === 'frog_line' || q.kind === 'counter' || q.kind === 'queue' || q.kind === 'mark_count' || q.kind === 'en_listen' || q.kind === 'en_letter_twin') {
    assert(Array.isArray(q.options), `Missing options array in ${ctx}`);
    const expectedCount = q.mode === 'teacher_check' ? 3 : 4;
    assert.strictEqual(q.options.length, expectedCount, `Expected ${expectedCount} options in ${ctx}, got ${q.options.length}`);
    const vals = q.options.map(o => o.value);
    assert.strictEqual(new Set(vals).size, vals.length, `Duplicate option values in ${ctx}: ${vals.join(',')}`);
    assert(vals.includes(q.answer), `Answer "${q.answer}" not in options [${vals.join(',')}] for ${ctx}`);
  } else if (q.kind === 'scene_pick') {
    assert(Array.isArray(q.items) && q.items.length >= 4, `Invalid scene_pick items in ${ctx}`);
    const ids = q.items.map(i => i.id);
    assert(ids.includes(q.answer), `Answer "${q.answer}" not in scene_pick items for ${ctx}`);
  } else if (q.kind === 'en_order') {
    assert(Array.isArray(q.orderCards) && q.orderCards.length === 4, `Invalid en_order cards in ${ctx}`);
    assert(q.orderCards.some(c => c.value === q.answer), `Answer not in en_order cards for ${ctx}`);
  } else if (q.kind === 'en_builder') {
    assert(typeof q.word === 'string' && q.word.length >= 3, `Invalid en_builder word in ${ctx}`);
    assert.strictEqual(q.pool.length, q.word.length, `Pool length mismatch in ${ctx}`);
    const sortedPool = q.pool.map(p => p.ch).sort().join('');
    const sortedWord = q.word.split('').sort().join('');
    assert.strictEqual(sortedPool, sortedWord, `Pool letters mismatch in ${ctx}`);
  } else if (q.kind === 'sentence_builder') {
    assert(Array.isArray(q.pool) && Array.isArray(q.answerOrder), `Invalid sentence_builder in ${ctx}`);
    assert.strictEqual(q.pool.length, q.answerOrder.length, `Sentence pool length mismatch in ${ctx}`);
    q.pool.forEach(p => verifyRubyText(p.ruby, ctx + '.pool'));
  } else {
    assert.fail(`Unknown question kind "${q.kind}" in ${ctx}`);
  }

  // Verify mathematical accuracy for dynamic math questions!
  if (q.kind === 'sign_trap') {
    const expected = q.op === '+' ? q.a + q.b : q.a - q.b;
    assert.strictEqual(Number(q.answer), expected, `Sign trap math mismatch: ${q.a}${q.op}${q.b} != ${q.answer}`);
  }
  if (q.kind === 'mark_count') {
    const actualTargets = q.board.filter(c => c.isTarget).length;
    assert.strictEqual(Number(q.answer), actualTargets, `Mark count mismatch: expected ${actualTargets}, got ${q.answer}`);
  }
  if (q.kind === 'clock') {
    const svg = CD.Art.clockSVG(q.hour, q.minute);
    assert(svg.includes('<svg') && svg.includes('时针'), `Clock SVG invalid in ${ctx}`);
  }
  if (q.kind === 'frog_line') {
    const svg = CD.Art.frogNumberLineSVG(q.start, q.jumps, q.maxVal);
    assert(svg.includes('<svg') && svg.includes('🐸'), `Frog SVG invalid in ${ctx}`);
    let pos = q.start;
    q.jumps.forEach(j => {
      pos += j;
      assert(pos >= 0 && pos <= q.maxVal, `Frog jumped out of bounds [0,${q.maxVal}]: ${pos} in ${ctx}`);
    });
  }
  if (q.kind === 'counter') {
    const svg = CD.Art.counterSVG(q.number);
    assert(svg.includes('<svg') && svg.includes('十位'), `Counter SVG invalid in ${ctx}`);
  }
  if (q.kind === 'queue') {
    const svg = CD.Art.animalQueueSVG(q.queueConfig);
    assert(svg.includes('排头') && svg.includes('排尾'), `Queue SVG invalid in ${ctx}`);
  }
}

console.log('2. Stress-testing all 7 Math modes x 60 runs (G1 & G2)...');
let mathChecked = 0;
for (const grade of ['g1', 'g2']) {
  for (const m of CD.MathData.MODES) {
    for (let run = 0; run < 30; run++) {
      const batch = CD.MathData.generateSession(m.id, 6, grade);
      assert.strictEqual(batch.length, 6, `Math batch length != 6 for ${m.id}`);
      batch.forEach((q, idx) => {
        verifyQuestion(q, `math.${grade}.${m.id}[${run}][${idx}]`);
        mathChecked++;
      });
    }
  }
}
console.log(`   OK: Verified ${mathChecked} generated math questions!`);

console.log('3. Exhaustively verifying all Chinese reading, instruction, lookalike & sentence banks...');
let cnChecked = 0;
CD.ChineseData.READING_BANK.forEach((item, i) => {
  verifyQuestion(CD.ChineseData.toReadingQuestion(item), `cn.reading[${i}]`);
  cnChecked++;
});
CD.ChineseData.INSTRUCTION_BANK.forEach((item, i) => {
  verifyQuestion(CD.ChineseData.toInstructionQuestion(item), `cn.instruction[${i}]`);
  cnChecked++;
});
CD.ChineseData.LOOKALIKE_BANK.forEach((item, i) => {
  verifyQuestion(CD.ChineseData.toLookalikeQuestion(item), `cn.lookalike[${i}]`);
  cnChecked++;
});
CD.ChineseData.SENTENCE_BANK.forEach((item, i) => {
  verifyQuestion(CD.ChineseData.toSentenceQuestion(item), `cn.sentence[${i}]`);
  cnChecked++;
});
console.log(`   OK: Verified all ${cnChecked} handcrafted Chinese questions!`);

console.log('4. Exhaustively verifying all English vocab, letter twins, phonics & order generators...');
let enChecked = 0;
CD.EnglishData.VOCAB.forEach((v, i) => {
  verifyQuestion(CD.EnglishData.makeListenCatchQuestion(v, i), `en.listen[${v.word}]`);
  enChecked++;
});
CD.EnglishData.LETTER_TWINS_BANK.forEach((item, i) => {
  verifyQuestion(CD.EnglishData.toLetterTwinQuestion(item), `en.letterTwin[${i}]`);
  enChecked++;
});
CD.EnglishData.SPELL_WORDS.forEach((v, i) => {
  verifyQuestion(CD.EnglishData.makeWordBuilderQuestion(v, i), `en.spell[${v.word}]`);
  enChecked++;
});
for (let i = 0; i < 60; i++) {
  verifyQuestion(CD.EnglishData.makeEnglishOrderQuestion(i), `en.order[${i}]`);
  enChecked++;
}
console.log(`   OK: Verified ${enChecked} English questions (${CD.EnglishData.VOCAB.length} vocabulary words)!`);

console.log('5. Verifying all 6 Multi-Subject Detective Cases...');
let caseChecked = 0;
CD.CasesData.CASES.forEach(c => {
  verifyRubyText(c.introRuby, `case.${c.id}.intro`);
  const qs = CD.CasesData.buildCaseQuestions(c.id, 'g1');
  assert.strictEqual(qs.length, 5, `Case ${c.id} should have 5 steps`);
  qs.forEach((q, idx) => {
    verifyQuestion(q, `case.${c.id}.step[${idx}]`);
    caseChecked++;
  });
});
console.log(`   OK: Verified all ${CD.CasesData.CASES.length} cases (${caseChecked} combined steps)!`);

console.log('6. Verifying Storage, Careless Analytics, Mistake Graduation & Sticker Unlocks...');
CD.Storage.resetAll();
CD.Storage.recordRushTap();
CD.Storage.recordOutcome({ firstTry: true, stars: 2 });
CD.Storage.recordCarelessError('math_sign', { id: 'test_m1', subject: 'math', tag: '符号', summary: '9-4', tip: '减号', question: { id: 'test_m1' } });
assert.strictEqual(CD.Storage.getState().carelessStats.rush_tap, 1);
assert.strictEqual(CD.Storage.getState().carelessStats.math_sign, 1);
assert.strictEqual(CD.Storage.getState().mistakes.length, 1);
CD.Storage.markMistakeReviewed('test_m1', true);
assert.strictEqual(CD.Storage.getState().mistakes.length, 1, 'Should need 2 consecutive correct reviews to graduate');
CD.Storage.markMistakeReviewed('test_m1', true);
assert.strictEqual(CD.Storage.getState().mistakes.length, 0, 'Should graduate after 2 correct reviews');
const unlocked = CD.Storage.unlockRandomSticker(CD.Art.STICKERS);
assert(unlocked && unlocked.id !== 'doudou_badge', 'Should unlock a new sticker');
console.log('   OK: Storage, careless analytics & sticker unlock verified!');

console.log('7. Checking iOS Project & Asset Integrity...');
const requiredFiles = [
  'project.yml',
  '.github/workflows/build-ipa.yml',
  'CarefulDetective/Info.plist',
  'CarefulDetective/CarefulDetectiveApp.swift',
  'CarefulDetective/ContentView.swift',
  'CarefulDetective/GameWebView.swift',
  'CarefulDetective/Assets.xcassets/Contents.json',
  'CarefulDetective/Assets.xcassets/AppIcon.appiconset/Contents.json',
  'CarefulDetective/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png',
  'CarefulDetective/Assets.xcassets/AccentColor.colorset/Contents.json',
  'CarefulDetective/Assets.xcassets/LaunchBackground.colorset/Contents.json',
  'CarefulDetective/Resources/Game/index.html',
  'CarefulDetective/Resources/Game/styles/app.css',
  '安装与签名指南.md'
];
for (const rf of requiredFiles) {
  const p = path.join(ROOT, rf);
  assert(fs.existsSync(p), `Missing required project file: ${rf}`);
}
// Verify AppIcon PNG header & dimensions (1024x1024, colorType 2 = RGB opaque)
const iconBuf = fs.readFileSync(path.join(ROOT, 'CarefulDetective/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png'));
assert.strictEqual(iconBuf.readUInt32BE(16), 1024, 'AppIcon width must be 1024');
assert.strictEqual(iconBuf.readUInt32BE(20), 1024, 'AppIcon height must be 1024');
assert.strictEqual(iconBuf[25], 2, 'AppIcon PNG must be opaque RGB (no alpha channel)');

// Verify all xcassets Contents.json files parse as valid JSON
const jsonCatalogs = [
  'CarefulDetective/Assets.xcassets/Contents.json',
  'CarefulDetective/Assets.xcassets/AccentColor.colorset/Contents.json',
  'CarefulDetective/Assets.xcassets/LaunchBackground.colorset/Contents.json',
  'CarefulDetective/Assets.xcassets/AppIcon.appiconset/Contents.json'
];
for (const jf of jsonCatalogs) {
  JSON.parse(fs.readFileSync(path.join(ROOT, jf), 'utf8'));
}

// Verify all linked CSS & JS assets in index.html exist
const indexHtml = fs.readFileSync(path.join(GAME_DIR, 'index.html'), 'utf8');
const assetRefs = [...indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
assert(assetRefs.length >= 10, 'Expected CSS + 9 JS references in index.html');
for (const ref of assetRefs) {
  assert(fs.existsSync(path.join(GAME_DIR, ref)), `Missing linked asset in index.html: ${ref}`);
}

console.log('   OK: All iOS project files, Swift sources, JSON catalogs, HTML links, CI workflow, and 1024x1024 RGB AppIcon verified!');

console.log('\nALL TESTS PASSED! Ready for iOS build & play!');
