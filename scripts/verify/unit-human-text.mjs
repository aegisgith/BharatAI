// "No AI slop, everywhere" (the organiser, 28 Dec 2026): no long dashes, bullet points in lists and short
// month names in every email that leaves, in Bharti's answers and in the app's other AI answers.
// src/lib/human-text.ts (the same file as in AImailPilot and the Bell Awards app) and src/lib/human-mail.ts.
//   node scripts/verify/unit-human-text.mjs
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const { build } = createRequire(join(ROOT, 'package.json'))('esbuild')
const load = async (p) => {
  const out = await build({ entryPoints: [join(ROOT, p)], bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' })
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'))
}
const T = await load('src/lib/human-text.ts'), M = await load('src/lib/human-mail.ts')
const src = (p) => readFileSync(join(ROOT, p), 'utf8')

let failed = 0
const check = (name, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  <- ' + String(detail ?? '').slice(0, 300))); if (!ok) failed++ }
const is = (name, got, want) => check(name, got === want, JSON.stringify(got))

is('a pause becomes a comma', T.humanText('Thank you — glad to help'), 'Thank you, glad to help')
is('...or a new sentence when a new clause starts', T.humanText('Never share it — we will not ask you for it.'), 'Never share it. We will not ask you for it.')
is('dates and times in words', T.humanText('28–29 July 2027, 10:00 AM – 6:00 PM, 28-29 July'), '28 and 29 July 2027, 10:00 AM to 6:00 PM, 28 and 29 July')
is('Hindi keeps its own way', T.humanText('28–29 जुलाई 2027'), '28-29 जुलाई 2027')
is('short months, only in dates', T.humanText('20 November 2026, in January; Mr August Rao; May 2027'), '20 Nov 2026, in Jan; Mr August Rao; May 2027')
is('bullet points', T.humanText('Please send:\n- your logo\n- your GSTIN\n- a phone number'), 'Please send:\n• your logo\n• your GSTIN\n• a phone number')
is('links, addresses and numbers stay', T.humanText('https://bharataiinnovation.com/a–b?x=1 a-b@c.in +91-89765-80367 BHAI-INQ-00573'), 'https://bharataiinnovation.com/a–b?x=1 a-b@c.in +91-89765-80367 BHAI-INQ-00573')

const html = '<p style="margin:0 — 1">20&ndash;21 November &mdash; <a href="https://x.in/a–b">Pass — ready</a></p><!-- a — b --><td>—</td>'
is('an email: only what is read changes', M.humanMailHtml(html), '<p style="margin:0 — 1">20 and 21 Nov, <a href="https://x.in/a–b">Pass, ready</a></p><!-- a — b --><td>-</td>')
is('a second time changes nothing', M.humanMailHtml(M.humanMailHtml(html)), M.humanMailHtml(html))
is('a name with a hyphen stays', M.humanSubject('Assessfy - AI platform — your listing'), 'Assessfy - AI platform, your listing')
is('typed lines in a pre-wrap block become bullets', M.humanMailHtml('<div style="white-space:pre-wrap">We need:\n- a logo\n- a name</div>'), '<div style="white-space:pre-wrap">We need:\n&#8226; a logo\n&#8226; a name</div>')

const body = { Recipients: { To: ['a@b.in'] }, Content: { Subject: 'New enquiry — Asha', From: 'X — Y <a@b.in>', Body: [{ ContentType: 'HTML', Content: '<p>Hi — 3 January</p>' }, { ContentType: 'PlainText', Content: 'Hi — 3 January' }], Attachments: [{ Name: 'a — b.pdf', BinaryContent: 'x—y' }] } }
const o = JSON.parse(M.humanElasticBody(JSON.stringify(body)))
check('the body for Elastic: subject and both texts', o.Content.Subject === 'New enquiry, Asha' && o.Content.Body[0].Content === '<p>Hi, 3 Jan</p>' && o.Content.Body[1].Content === 'Hi, 3 Jan', JSON.stringify(o.Content))
check('...the sender, the recipient and the files are left alone', JSON.stringify([o.Recipients, o.Content.From, o.Content.Attachments]) === JSON.stringify([body.Recipients, body.Content.From, body.Content.Attachments]))
const clean = JSON.stringify({ Content: { Subject: 'Hello', Body: [{ ContentType: 'HTML', Content: '<p>Hi</p>' }] } })
check('...nothing to change: the same body; not JSON: as it came', M.humanElasticBody(clean) === clean && M.humanElasticBody('x — y') === 'x — y' && M.humanElasticBody(undefined) === undefined)

const idx = src('src/index.tsx'), out = src('src/lib/outlook-mail.ts'), bh = src('src/routes/bharti.ts')
check('both ways out clean the email: elasticFetch and our Outlook mailbox', /body: humanElasticBody\(elasticBodyWithPartners\(init\.body\)\)/.test(idx) && /m = \{ \.\.\.m, subject: humanSubject\(m\.subject\), html: humanMailHtml\(m\.html\) \}/.test(out))
check('the previews in Admin show the text as it leaves', /d\.html = humanMailHtml\(d\.html\)/.test(idx) && /d\.subject = humanSubject\(d\.subject\)/.test(idx))
check('Bharti: the clean-up is the last step on the model\'s words, and the rule is in what she is told', /return humanText\(String\(raw/.test(bh) && bh.includes('Never use a dash as a pause'))
check('Ask anything (app) and Ask (Admin) too', /return humanText\(/.test(src('src/routes/app-plus.ts')) && /humanText\(answer/.test(src('src/routes/admin-assist.ts')))
check('Bharti\'s own fixed texts hold no long dash', !/['"`][^'"`\n]*[–—][^'"`\n]*['"`]/.test(bh.split('\n').filter(l => !/^\s*\/\//.test(l) && !/\/[^/\n]*[–—][^/\n]*\//.test(l)).join('\n')))

console.log(failed ? `\n${failed} FAILED` : '\nall good')
process.exit(failed ? 1 : 0)
