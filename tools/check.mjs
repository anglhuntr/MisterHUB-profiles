// Checks what MisterHUB's own test of a gallery folder doesn't: every icon exists, every
// shortcut is made of keys MisterHUB knows, no page has two actions on one key, nothing has "style" or "gauge", every profile says where its shortcuts
// come from, and index.json lists every file. Run it with a MisterHUB checkout:
//   node tools/check.mjs C:\path\to\MisterHUB
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = process.argv[2];
if (!app) throw new Error('Which folder is MisterHUB in? node tools/check.mjs <folder>');

// The icons the app has: its built-in names, and Tabler Icons, which it has built in.
const src = join(app, 'crates/misterhub-daemon/src');
const builtIn = new Set(
  [...readFileSync(join(src, 'icons.rs'), 'utf8').matchAll(/\bc\(\s*"([a-z0-9-]+)"/g)].map((m) => m[1]),
);
if (builtIn.size < 20) throw new Error("Can't read the icon names in MisterHUB's icons.rs");
const pack = (css) =>
  new Set(
    [...readFileSync(join(src, 'icons/tabler', css), 'utf8').matchAll(/\.ti-([a-z0-9-]+):+before/g)].map((m) => m[1]),
  );
const packs = {
  tabler: pack('tabler-icons.min.css'),
  'tabler-filled': pack('tabler-icons-filled.min.css'),
};

// The key names in MisterHUB's parse_combo and special_key (Windows).
const named = new Set(
  (
    'ctrl control shift alt win windows meta super cmd enter return esc escape tab space backspace ' +
    'delete del home end pageup pgup pagedown pgdn up down left right plus insert ins printscreen ' +
    'prtsc pause capslock numlock scrolllock'
  ).split(' '),
);
const isKey = (k) =>
  [...k].length === 1 || named.has(k) || /^num\d$/.test(k) || /^f([1-9]|1\d|2[0-4])$/.test(k);

const problems = [];
const index = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8')).profiles;
const listed = new Set(index.map((e) => e.id));
for (const f of readdirSync(join(root, 'profiles')))
  if (!listed.has(f.replace(/\.toml$/, ''))) problems.push(`${f}: not in index.json`);

for (const e of index) {
  const bad = (what) => problems.push(`${e.id}: ${what}`);
  const text = readFileSync(join(root, 'profiles', `${e.id}.toml`), 'utf8');
  const icons = [...text.matchAll(/\bicon = "([^"]*)"/g)].map((m) => m[1]);
  for (const name of new Set([e.icon, ...icons].filter(Boolean))) {
    const [set, icon] = name.includes(':') ? name.split(':') : [null, name];
    const known = set ? packs[set]?.has(icon) : builtIn.has(icon);
    if (!known) bad(`no icon called "${name}"`);
  }
  let combos = 0;
  for (const [, kind, a, b] of text.matchAll(/\b(keys|game_keys|hold_keys) = (?:"([^"]*)"|'([^']*)')/g)) {
    combos++;
    const combo = a !== undefined ? JSON.parse(`"${a}"`) : b;
    const wrong = combo.split('+').filter((k) => !isKey(k.trim().toLowerCase()));
    if (wrong.length) bad(`${kind} "${combo}": no key called "${wrong.join('", "')}"`);
  }
  // Every shortcut was read, however it's written.
  if (combos !== [...text.matchAll(/\b(keys|game_keys|hold_keys) = [^\[\s]/g)].length)
    bad("a shortcut this check can't read");
  if (!text.startsWith('#')) bad('no comment at the top saying where the shortcuts come from');
  // Every sound a key plays comes with the profile, and every one that comes is played.
  const played = new Set([...text.matchAll(/"sounds\/([^"]+)"/g)].map((m) => m[1]));
  const come = new Set((e.sounds || []).map((s) => `${e.id}/${s.name}`));
  for (const s of played) if (!come.has(s)) bad(`no sound sounds/${s}`);
  for (const s of come) if (!played.has(s)) bad(`no key plays sounds/${s}`);
  if (e.logo && !e.logo.startsWith('https://')) bad('"logo" must be an https address');
  if (!e.source) bad('no "source" in index.json');
  if (/^\s*(style|gauge)\s*=/m.test(text)) bad('leave out "style" and "gauge"');
  text.split(/^\[\[profiles\.pages\]\]/m).slice(1).forEach((page, i) => {
    const keys = [...page.matchAll(/^\s*(?:\{ )?key = (\d+)/gm)].map((m) => +m[1]);
    for (const k of keys.filter((k, at) => keys.indexOf(k) !== at))
      bad(`page ${i + 1} has key ${k} twice`);
  });
}
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log(`${index.length} profiles: icons, keys and index are fine`);
