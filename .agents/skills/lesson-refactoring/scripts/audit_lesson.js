#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--lesson' && argv[i + 1]) args.lesson = argv[++i];
    else if (argv[i] === '--css' && argv[i + 1]) args.css = argv[++i];
  }
  return args;
}

const args = parseArgs(process.argv);
if (!args.lesson || !args.css) {
  console.error('Usage: node audit_lesson.js --lesson <lessonDir> --css <cssFilePath>');
  process.exit(1);
}

const LESSON_DIR = path.resolve(args.lesson);
const CSS_PATH = path.resolve(args.css);
const CSS_BASENAME = path.basename(CSS_PATH);

const failures = [];
const assert = (cond, msg) => {
  if (!cond) failures.push(msg);
};

// 1. Backups & No duplicate CSS
const imgBackupDir = path.join(LESSON_DIR, 'images_backup');
const fileBackupDir = path.join(LESSON_DIR, 'backup_files');
assert(fs.existsSync(imgBackupDir) && fs.readdirSync(imgBackupDir).length > 0, 'Missing or empty images_backup/');
assert(fs.existsSync(path.join(fileBackupDir, 'slides.html')), 'Missing backup_files/slides.html');
assert(fs.existsSync(path.join(fileBackupDir, CSS_BASENAME)), `Missing backup_files/${CSS_BASENAME}`);

const localCss = fs.readdirSync(LESSON_DIR).filter((f) => f.endsWith('.css'));
assert(localCss.length === 0, 'Duplicate local CSS files in lesson folder: ' + localCss.join(', '));

// 2. CSS Audit
const css = fs.readFileSync(CSS_PATH, 'utf8');
for (let i = 1; i <= 8; i++) {
  assert(css.includes(`--space-${i}:`), `CSS missing 8pt spacing token --space-${i}`);
}
assert(css.includes('line-height: 1.65'), 'CSS missing line-height: 1.65');
assert(css.includes('aspect-ratio: 4 / 3'), 'CSS missing aspect-ratio: 4 / 3');
assert(css.includes('object-fit: cover'), 'CSS missing object-fit: cover');
assert(css.includes('clamp('), 'CSS missing clamp() fluid typography');
assert(css.includes(':focus-visible'), 'CSS missing :focus-visible');
assert(css.includes('prefers-reduced-motion'), 'CSS missing prefers-reduced-motion');
assert(!/gradient\(/i.test(css), 'Unslop violation: gradient() found in CSS');
assert(!/backdrop-filter/i.test(css), 'Unslop violation: backdrop-filter found in CSS');
assert(!/transform:\s*scale/i.test(css), 'Unslop violation: transform scale found in CSS');

// Extract :root hex tokens for WCAG AA check
function extractToken(name) {
  const m = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  return m ? m[1].toUpperCase() : null;
}

function relLuminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const bgCanvas = extractToken('--bg-canvas');
const surfaceCard = extractToken('--surface-card');
const textPrimary = extractToken('--text-primary');
const textSecondary = extractToken('--text-secondary');
const accentInk = extractToken('--accent-ink');

const contrastChecks = [
  [textPrimary, bgCanvas, '--text-primary on --bg-canvas'],
  [textPrimary, surfaceCard, '--text-primary on --surface-card'],
  [textSecondary, bgCanvas, '--text-secondary on --bg-canvas'],
  [textSecondary, surfaceCard, '--text-secondary on --surface-card'],
  [accentInk, bgCanvas, '--accent-ink on --bg-canvas'],
  [accentInk, surfaceCard, '--accent-ink on --surface-card']
];

console.log('=== WCAG AA Contrast Check ===');
for (const [fg, bg, label] of contrastChecks) {
  assert(fg && bg, `Missing color tokens for contrast pair: ${label}`);
  if (fg && bg) {
    const ratio = contrast(fg, bg);
    console.log(`  ${label} (${fg} / ${bg}): ${ratio.toFixed(2)}:1 ${ratio >= 4.5 ? 'PASS' : 'FAIL'}`);
    assert(ratio >= 4.5, `WCAG AA contrast failure (< 4.5:1) for ${label}: ${ratio.toFixed(2)}:1`);
  }
}

// 3. HTML Audit (slides.html + numbered 01-*.html ~ NN-*.html)
const allHtml = fs.readdirSync(LESSON_DIR).filter((f) => f.endsWith('.html')).sort();
const slideFiles = allHtml.filter((f) => /^\d{2}-.*\.html$/.test(f));
assert(allHtml.includes('slides.html'), 'Missing slides.html');
assert(slideFiles.length > 0, 'No standalone numbered slide HTML files (01-*.html) found');

const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

for (const fname of allHtml) {
  const html = fs.readFileSync(path.join(LESSON_DIR, fname), 'utf8');
  assert(html.includes(`../../common/css/${CSS_BASENAME}`), `${fname}: missing link to ../../common/css/${CSS_BASENAME}`);
  assert(html.includes('../../common/js/lesson-guard.js'), `${fname}: missing lesson-guard.js`);
  assert(html.includes('content="width=device-width, initial-scale=1.0"'), `${fname}: missing responsive viewport`);
  assert(!/<style[\s>]/i.test(html), `${fname}: contains forbidden inline <style> block`);
  assert(!emojiRegex.test(html), `${fname}: contains decorative emoji`);
  assert(html.includes('class="slide-nav"'), `${fname}: missing .slide-nav`);
  assert(html.includes('role="progressbar"'), `${fname}: missing progress bar`);
  assert(html.includes('ArrowRight') && html.includes('ArrowLeft'), `${fname}: missing keyboard navigation`);

  // Check inline style attributes (only progress bar width allowed)
  const styleAttrs = [...html.matchAll(/style="([^"]+)"/gi)].map((m) => m[1]);
  const disallowed = styleAttrs.filter((st) => !/^width:\s*[0-9.]+%;?$/.test(st.trim()));
  assert(disallowed.length === 0, `${fname}: disallowed inline style(s): ${disallowed.join(' | ')}`);
}

// Standalone slide specific checks
slideFiles.forEach((fname, idx) => {
  const html = fs.readFileSync(path.join(LESSON_DIR, fname), 'utf8');
  const isFirst = idx === 0;
  assert(html.includes('class="slide-header"'), `${fname}: missing .slide-header`);
  assert(html.includes('content-panel'), `${fname}: missing .content-panel`);

  const imgMatches = [...html.matchAll(/<img\s+([^>]+)>/gi)];
  for (const m of imgMatches) {
    const attrs = m[1];
    const src = (attrs.match(/src="([^"]+)"/) || [])[1];
    const alt = (attrs.match(/alt="([^"]+)"/) || [])[1];
    const w = (attrs.match(/width="(\d+)"/) || [])[1];
    const h = (attrs.match(/height="(\d+)"/) || [])[1];
    assert(src && fs.existsSync(path.join(LESSON_DIR, src)), `${fname}: broken image src "${src}"`);
    assert(alt && alt.length >= 15, `${fname}: alt text missing or too short (<15 chars)`);
    assert(w && h, `${fname}: missing explicit width/height attributes on <img>`);
    if (isFirst) {
      assert(attrs.includes('fetchpriority="high"'), `${fname}: LCP image missing fetchpriority="high"`);
      assert(!attrs.includes('loading="lazy"'), `${fname}: LCP image must not use loading="lazy"`);
    } else {
      assert(attrs.includes('loading="lazy"'), `${fname}: non-LCP image missing loading="lazy"`);
      assert(attrs.includes('decoding="async"'), `${fname}: image missing decoding="async"`);
    }
  }
});

// Check slides.html inline JS syntax
const hubHtml = fs.readFileSync(path.join(LESSON_DIR, 'slides.html'), 'utf8');
const scriptBlocks = [...hubHtml.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
scriptBlocks.forEach((m, i) => {
  try {
    new Function(m[1]);
  } catch (err) {
    failures.push(`slides.html inline script #${i + 1} syntax error: ${err.message}`);
  }
});

console.log('\n=== Lesson Audit Summary ===');
console.log(`Lesson: ${LESSON_DIR}`);
console.log(`CSS:    ${CSS_PATH}`);
console.log(`Slides: ${slideFiles.length} standalone HTMLs + slides.html`);

if (failures.length === 0) {
  console.log('RESULT: PASS (0 failures)');
} else {
  console.error(`RESULT: FAIL (${failures.length} issue(s))`);
  failures.forEach((f) => console.error(' - ' + f));
  process.exit(1);
}
