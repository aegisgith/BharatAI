// Bharti learns (19 Dec 2026): the only way the 36-hour review talks to the site.
//
//   node scripts/bharti-review/review.mjs fetch <run folder>      writes <run folder>/questions.json
//   node scripts/bharti-review/review.mjs submit <drafts.json>    sends the drafts, prints the answer
//
// The secret is read from BHARTI_REVIEW_SECRET, else from %USERPROFILE%\.bharti-review\secret.
// It never goes into the prompt or a log. The site keeps every draft as 'proposed': nothing
// reaches Bharti until someone approves it in Admin -> Bharti -> To review.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

const BASE = (process.env.BHARTI_REVIEW_BASE || 'https://bharataiinnovation.com').replace(/\/+$/, '');
const HOME = join(homedir(), '.bharti-review');

function secret() {
  const fromEnv = String(process.env.BHARTI_REVIEW_SECRET || '').trim();
  if (fromEnv) return fromEnv;
  const f = join(HOME, 'secret');
  if (existsSync(f)) return readFileSync(f, 'utf8').trim();
  throw new Error('No secret: put it in ' + f + ' (one line), or set BHARTI_REVIEW_SECRET.');
}
async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { Authorization: 'Bearer ' + secret(), 'Content-Type': 'application/json', 'User-Agent': 'bharti-review/1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
  if (!res.ok) throw new Error(method + ' ' + path + ' answered ' + res.status + ': ' + (json?.error || text.slice(0, 300)));
  return json;
}

const [cmd, arg] = process.argv.slice(2);
try {
  if (cmd === 'fetch') {
    const dir = resolve(arg || '.');
    mkdirSync(dir, { recursive: true });
    const d = await call('GET', '/api/bharti-review/questions');
    writeFileSync(join(dir, 'questions.json'), JSON.stringify(d, null, 2));
    const open = (d.drafts || []).filter(x => x.status !== 'rejected').length;
    console.log(`questions after #${d.after}: ${d.questions.length} (last #${d.last_id}); notes: ${d.knowledge.length}; drafts waiting: ${open}; rejected before: ${(d.drafts || []).length - open}`);
    console.log('written: ' + join(dir, 'questions.json'));
  } else if (cmd === 'submit') {
    if (!arg) throw new Error('Give the drafts file.');
    const body = JSON.parse(readFileSync(resolve(arg), 'utf8'));
    if (!Array.isArray(body.drafts)) throw new Error('The file needs { reviewed_to, summary, drafts: [...] }.');
    const r = await call('POST', '/api/bharti-review/drafts', body);
    console.log(JSON.stringify(r, null, 2));
  } else {
    console.log('Use: review.mjs fetch <run folder> | review.mjs submit <drafts.json>');
    process.exit(2);
  }
} catch (e) {
  console.error(String(e && e.message || e));
  process.exit(1);
}
