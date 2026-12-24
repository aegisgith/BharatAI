// Bharti learns (19 Dec 2026; reworked 24 Dec 2026): the only way the 36-hour review talks to
// the site. run.ps1 calls it; Claude never does (Claude only reads the run folder and writes
// drafts.json there).
//
//   node scripts/bharti-review/review.mjs fetch <run folder>       questions.json, site-facts.md, how-bharti-works.md, plan.json
//   node scripts/bharti-review/review.mjs submit <run folder>      sends <run folder>/drafts.json, writes submitted.json
//   node scripts/bharti-review/review.mjs heartbeat <run folder>   nothing new to read: an empty review, so reminders still go
//   node scripts/bharti-review/review.mjs problem <run folder> "what went wrong"
//
// The secret is read from BHARTI_REVIEW_SECRET, else from %USERPROFILE%\.bharti-review\secret.
// It never goes into the prompt, the run folder or a log. The site keeps every draft as
// 'proposed': nothing reaches Bharti until someone approves it in Admin -> Bharti -> To review.
//
// 25 Dec 2026: questions.json may also hold `flow_questions`, what people wrote first on
// WhatsApp when a chat flow answered instead of Bharti. They count as work to read, and the
// mark for them (`flow_to`) is always taken from what the site gave, never from drafts.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const BASE = (process.env.BHARTI_REVIEW_BASE || 'https://bharataiinnovation.com').replace(/\/+$/, '');
const HOME = join(homedir(), '.bharti-review');
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

function secret() {
  const fromEnv = String(process.env.BHARTI_REVIEW_SECRET || '').trim();
  if (fromEnv) return fromEnv;
  const f = join(HOME, 'secret');
  if (existsSync(f)) return readFileSync(f, 'utf8').trim();
  throw new Error('No secret: put it in ' + f + ' (one line), or set BHARTI_REVIEW_SECRET.');
}
// A network failure or a gateway error is tried again (three tries, 5 then 20 seconds apart): a
// review that took Claude ten minutes must not be lost to a blip, for example a PC that has just
// woken up. Sending the same drafts twice is safe: the site skips a draft it already holds.
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function call(method, path, body) {
  let last = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) await sleep(attempt === 2 ? 5000 : 20000);
    let res;
    try {
      res = await fetch(BASE + path, {
        method,
        headers: { Authorization: 'Bearer ' + secret(), 'Content-Type': 'application/json', 'User-Agent': 'bharti-review/2' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(60000),
      });
    } catch (e) {
      last = new Error(method + ' ' + path + ' did not get through (' + String(e?.cause?.code || e?.name || e?.message || e) + ')');
      console.error('try ' + attempt + ': ' + last.message);
      continue;
    }
    const text = await res.text();
    let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    if (res.ok) return json;
    last = new Error(method + ' ' + path + ' answered ' + res.status + ': ' + (json?.error || text.slice(0, 300)));
    if (![502, 504, 520, 521, 522, 523, 524].includes(res.status)) throw last;
    console.error('try ' + attempt + ': ' + last.message);
  }
  throw last;
}
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));

// Section 22 of the handbook: how Bharti works and what code already answers. It explains her;
// it is not a source of facts for visitors (those come from the live site only).
function howBhartiWorks() {
  try {
    const t = readFileSync(join(REPO, 'docs', 'PROJECT-HANDBOOK.md'), 'utf8').replace(/\r\n/g, '\n');
    const a = t.search(/^## 22\. /m);
    if (a < 0) return '';
    const rest = t.slice(a + 4);
    const b = rest.search(/^## \d+\. /m);
    return t.slice(a, b < 0 ? undefined : a + 4 + b).trim() + '\n';
  } catch { return ''; }
}
function submitBody(dir, body) {
  // What this review was shown: the thumbs-down questions (so a late one is not shown twice)
  // and how many questions it read.
  const qf = join(dir, 'questions.json');
  if (existsSync(qf)) {
    const q = readJson(qf);
    const all = [...(q.questions || []), ...(q.late_feedback || [])];
    body.seen_down = all.filter(x => x.helpful === -1).map(x => x.id);
    if (body.read === undefined) body.read = (q.questions || []).length + (q.flow_questions || []).length;
    if (!body.reviewed_to) body.reviewed_to = q.last_id;
    if (q.flow_last !== undefined) body.flow_to = q.flow_last; else delete body.flow_to;
  }
  return body;
}

const [cmd, arg, extra] = process.argv.slice(2);
try {
  if (cmd === 'fetch') {
    const dir = resolve(arg || '.');
    mkdirSync(dir, { recursive: true });
    const d = await call('GET', '/api/bharti-review/questions');
    const site = d.site || [], house = d.house || [];
    delete d.site; delete d.house;
    writeFileSync(join(dir, 'questions.json'), JSON.stringify(d, null, 2));
    writeFileSync(join(dir, 'site-facts.md'), '# What Bharti reads from the live website today\n\nOne line per fact, with its section in brackets. Lines that start "(Mumbai 2026, the last edition" are about the last edition, not Delhi 2027.\n\n'
      + site.map(l => '- ' + l).join('\n') + '\n\n# Facts built into Bharti (house facts and booth sizes)\n\n' + house.map(l => '- ' + l).join('\n') + '\n');
    writeFileSync(join(dir, 'how-bharti-works.md'), howBhartiWorks() || 'The handbook section could not be read on this PC.\n');
    const open = (d.drafts || []).filter(x => x.status !== 'rejected').length;
    const flowQ = (d.flow_questions || []).length;
    const work = d.questions.length + (d.late_feedback || []).length + (d.team_chats || []).length + flowQ;
    writeFileSync(join(dir, 'plan.json'), JSON.stringify({ work, questions: d.questions.length, late_feedback: (d.late_feedback || []).length, team_chats: (d.team_chats || []).length, flow_questions: flowQ, last_id: d.last_id, site_facts: site.length }));
    console.log(`questions after #${d.after}: ${d.questions.length} (last #${d.last_id}); late thumbs down: ${(d.late_feedback || []).length}; first WhatsApp messages a chat flow answered: ${flowQ}; chats the team answered: ${(d.team_chats || []).length}; notes: ${d.knowledge.length}; drafts waiting: ${open}; rejected before: ${(d.drafts || []).length - open}; site facts: ${site.length}`);
    if (!site.length) console.log('WARNING: the site gave no facts (its /llms.txt could not be read). Drafts from this run cannot be checked against the site.');
  } else if (cmd === 'submit' || cmd === 'heartbeat') {
    if (!arg) throw new Error('Give the run folder.');
    const dir = resolve(arg);
    const file = join(dir, 'drafts.json');
    let body;
    if (cmd === 'heartbeat') {
      body = { run: 'review ' + new Date().toISOString().slice(0, 16).replace('T', ' '), summary: 'No new questions since the last review.', drafts: [] };
      writeFileSync(file, JSON.stringify(body, null, 2));
    } else {
      if (!existsSync(file)) throw new Error('No drafts.json in ' + dir + ': the review did not write its drafts.');
      body = readJson(file);
      if (!body || !Array.isArray(body.drafts)) throw new Error('drafts.json needs { summary, drafts: [...] }.');
    }
    const r = await call('POST', '/api/bharti-review/drafts', submitBody(dir, body));
    writeFileSync(join(dir, 'submitted.json'), JSON.stringify(r, null, 2));
    console.log(`sent: ${r.added} draft(s) kept, ${(r.skipped || []).length} skipped, ${r.waiting ?? '?'} waiting in all; emailed: ${!!r.emailed}; reminder: ${!!r.reminded}`);
    for (const s of r.skipped || []) console.log('  skipped: ' + s);
  } else if (cmd === 'problem') {
    const r = await call('POST', '/api/bharti-review/problem', { problem: String(extra || 'The review did not finish.').slice(0, 400) });
    console.log('problem reported; emailed: ' + !!r.emailed);
  } else {
    console.log('Use: review.mjs fetch|submit|heartbeat <run folder> | review.mjs problem <run folder> "what went wrong"');
    process.exit(2);
  }
} catch (e) {
  console.error(String(e && e.message || e));
  process.exit(1);
}
