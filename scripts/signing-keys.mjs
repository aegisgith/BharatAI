#!/usr/bin/env node
// Which step of changing the admin password the site is on (handbook section 14, 24 Dec 2026).
//
// Read-only: one GET to /api/admin/signing-keys, which answers in words and never with a key.
// The admin password is typed at a hidden prompt. It is not put on the command line, where the
// shell would keep it in its history, and it is sent to the site and nowhere else.
//
//   node scripts/signing-keys.mjs
//   node scripts/signing-keys.mjs --base http://127.0.0.1:8788      (a local build)
//
// The steps it guides, in this order and no other:
//   1. npx wrangler pages secret put SIGNING_SECRET --project-name bharatai-networking
//      Paste the admin password of today. Deploy. Run this script: it must say "the same".
//   2. npx wrangler pages secret put ADMIN_SECRET --project-name bharatai-networking
//      Type the new admin password. Deploy. Run this script with the NEW password.
// A secret only takes effect on the next deployment (Cloudflare, Deployments, Retry deployment).

const args = process.argv.slice(2);
const baseAt = args.indexOf('--base');
const base = (baseAt >= 0 ? String(args[baseAt + 1] || '') : 'https://bharataiinnovation.com').replace(/\/+$/, '');

const stop = (msg, code = 1) => { console.error(msg); process.exit(code); };

let url;
try { url = new URL(base + '/api/admin/signing-keys'); } catch { stop('Not a web address: ' + base); }
const local = url.hostname === '127.0.0.1' || url.hostname === 'localhost';
// The password must never travel in the clear.
if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) stop('Only https, or http on this computer: ' + base);

const askHidden = (question) => new Promise((resolve) => {
  const stdin = process.stdin;
  if (!stdin.isTTY) {                       // piped in (the test does this); first line only
    let all = '';
    stdin.setEncoding('utf8');
    stdin.on('data', (d) => { all += d; }).on('end', () => resolve(all.split(/\r?\n/)[0]));
    return;
  }
  process.stdout.write(question);
  let typed = '';
  stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
  const onData = (chunk) => {
    for (const ch of chunk) {
      if (ch === '\r' || ch === '\n') {
        stdin.setRawMode(false); stdin.pause(); stdin.off('data', onData);
        process.stdout.write('\n');
        return resolve(typed);
      }
      if (ch === '\u0003') { stdin.setRawMode(false); process.stdout.write('\n'); process.exit(130); }
      if (ch === '\u007f' || ch === '\b') typed = typed.slice(0, -1);
      else typed += ch;
    }
  };
  stdin.on('data', onData);
});

const password = await askHidden('Admin password (nothing is shown while you type): ');
if (!password) stop('No password given. Nothing was asked of the site.');

let res;
try {
  res = await fetch(url, { headers: { Authorization: 'Bearer ' + password, Accept: 'application/json' }, redirect: 'manual' });
} catch (e) {
  stop('The site did not answer (' + (e?.cause?.code || e?.message || 'no reason given') + '). Nothing was changed.');
}
if (res.status === 401) stop('The site says this is not its admin password. Nothing was changed.', 2);
if (res.status === 404) stop('This site does not have the status line yet: the change is not deployed there.', 3);
if (res.status !== 200) stop('The site answered ' + res.status + '. Nothing was changed.', 4);

let j;
try { j = await res.json(); } catch { stop('The site answered, but not with the status. Nothing was changed.', 4); }
const also = Array.isArray(j.also_set) ? j.also_set : [];
console.log('');
console.log('Site:            ' + url.origin);
console.log('Signing key:     ' + String(j.signing_key || 'no answer'));
console.log('Staff sign-ins:  ' + String(j.staff_sign_ins || 'no answer'));
console.log('Also set:        ' + (also.length ? also.join(', ') : 'no other key'));
console.log('');
console.log('This only read the status. Nothing was changed.');
