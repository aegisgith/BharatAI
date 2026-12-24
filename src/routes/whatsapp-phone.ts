// WhatsApp on a phone (24 Dec 2026): the Replies screen as an app the team adds to the
// home screen (/whatsapp-app), and an alert on the phone when someone is waiting for a
// person. The alert is standard Web Push: the words are sealed for that one phone
// (RFC 8291, aes128gcm) and our server proves who it is with a signed pass (VAPID,
// RFC 8292). No outside service and no library: WebCrypto only.
//
// Tables: wa_push (migration 0080). The signing key lives in app_settings under a name
// the settings screen masks; it never goes to a browser.

import type { DeskDeps } from './whatsapp-desk'
let d: DeskDeps
export function phoneSetup(deps: DeskDeps) { d = deps }

const te = new TextEncoder()
export const b64u = (buf: ArrayBuffer | Uint8Array) => { const a = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let s = ''; for (const x of a) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
export const unb64u = (s: string) => { const t = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')); const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a }
const join = (...parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length } return out }
const hmac = async (key: Uint8Array, data: Uint8Array) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), data))

// Push services we will call. A stored address anywhere else is never fetched.
export const PUSH_HOST = /^(fcm\.googleapis\.com|android\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)$/i
export function pushEndpoint(v: unknown): string {
  try { const u = new URL(String(v || '')); return u.protocol === 'https:' && !u.username && !u.port && PUSH_HOST.test(u.hostname) && u.href.length < 1000 ? u.href : '' } catch { return '' }
}
export type Sub = { endpoint: string; p256dh: string; auth: string }
export function cleanSub(raw: any): Sub | null {
  const endpoint = pushEndpoint(raw?.endpoint), p = String(raw?.keys?.p256dh || raw?.p256dh || ''), a = String(raw?.keys?.auth || raw?.auth || '')
  if (!endpoint || !/^[A-Za-z0-9_-]{80,100}$/.test(p) || !/^[A-Za-z0-9_-]{16,32}$/.test(a)) return null
  try { if (unb64u(p).length !== 65 || unb64u(a).length !== 16) return null } catch { return null }
  return { endpoint, p256dh: p, auth: a }
}

// ---------- our signing key ----------
export const PUSH_SECRET_KEY = 'whatsapp_push_secret'   // "secret" in the name: the settings screen masks it
export const PUSH_PUBLIC_KEY = 'whatsapp_push_public'
export type Vapid = { publicKey: string; jwk: any }
export async function newVapid(): Promise<Vapid> {
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair
  return { publicKey: b64u(await crypto.subtle.exportKey('raw', k.publicKey) as ArrayBuffer), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) }
}
export async function vapidFor(c: any, make: boolean): Promise<Vapid | null> {
  const rows = await d.all(c, 'SELECT key, value FROM app_settings WHERE key IN (?, ?)', PUSH_SECRET_KEY, PUSH_PUBLIC_KEY).catch(() => [] as any[])
  const get = (k: string) => String(rows.find(r => r.key === k)?.value || '')
  try { const jwk = JSON.parse(get(PUSH_SECRET_KEY) || 'null'); if (jwk?.d && get(PUSH_PUBLIC_KEY)) return { publicKey: get(PUSH_PUBLIC_KEY), jwk } } catch { /* made again below */ }
  if (!make) return null
  const v = await newVapid()
  // Whoever writes first keeps their key; a second caller reads it back.
  await d.run(c, "INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))", PUSH_SECRET_KEY, JSON.stringify(v.jwk))
  const kept = await d.one(c, 'SELECT value FROM app_settings WHERE key = ?', PUSH_SECRET_KEY)
  if (String(kept?.value || '') !== JSON.stringify(v.jwk)) return vapidFor(c, false)
  await d.run(c, "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at", PUSH_PUBLIC_KEY, v.publicKey)
  return v
}
// The signed pass a push service asks for: who we are, for which service, for 12 hours.
export async function vapidHeader(v: Vapid, endpoint: string, subject: string, now = Date.now()): Promise<string> {
  const head = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const body = b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })))
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head + '.' + body))
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.publicKey}`
}
// The words, sealed so only that phone can read them.
export async function sealPush(sub: Sub, text: string, o: { salt?: Uint8Array; keys?: CryptoKeyPair } = {}): Promise<Uint8Array> {
  const ua = unb64u(sub.p256dh), auth = unb64u(sub.auth)
  const mine = o.keys || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey) as ArrayBuffer)
  const theirs = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs } as any, mine.privateKey, 256))
  const ikm = await hmac(await hmac(auth, shared), join(te.encode('WebPush: info\0'), ua, pub, new Uint8Array([1])))
  const salt = o.salt || crypto.getRandomValues(new Uint8Array(16))
  const prk = await hmac(salt, ikm)
  const cek = (await hmac(prk, join(te.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16)
  const nonce = (await hmac(prk, join(te.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12)
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt'])
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(te.encode(text), new Uint8Array([2]))))
  return join(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([pub.length]), pub, sealed)
}

export type PushNote = { title: string; body: string; url: string; tag: string }
export const SITE_SUBJECT = 'https://bharataiinnovation.com/contact'
// One alert to one phone. gone: the phone took the app off, so we forget it.
export async function pushOne(v: Vapid, sub: Sub, n: PushNote): Promise<{ ok: boolean; gone: boolean; status: number }> {
  if (!pushEndpoint(sub.endpoint)) return { ok: false, gone: true, status: 0 }
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000)
  try {
    const body = await sealPush(sub, JSON.stringify({ title: n.title.slice(0, 80), body: n.body.slice(0, 160), url: n.url, tag: n.tag }))
    const res = await fetch(sub.endpoint, { method: 'POST', body, signal: ctl.signal, redirect: 'manual',
      headers: { Authorization: await vapidHeader(v, sub.endpoint, SITE_SUBJECT), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high', Topic: n.tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'chat' } })
    return { ok: res.status >= 200 && res.status < 300, gone: res.status === 404 || res.status === 410, status: res.status }
  } catch { return { ok: false, gone: false, status: 0 } } finally { clearTimeout(timer) }
}
// Who hears about a chat: the person who looks after it, or, when nobody does, everyone.
// A phone set to "only mine" hears about its owner's chats and the ones nobody has.
export function whoHears(rows: { who: string; mine_only: number }[], assigned: string): number[] {
  const own = assigned ? rows.map((r, i) => (r.who === assigned ? i : -1)).filter(i => i >= 0) : []
  if (own.length) return own
  return rows.map((r, i) => (!assigned || !Number(r.mine_only) ? i : -1)).filter(i => i >= 0)
}
export async function pushChat(c: any, assigned: string, n: PushNote): Promise<number> {
  // A phone switched on from a named account goes quiet the moment that account is switched
  // off or is no longer an admin: these alerts carry people's names and messages.
  const rows = await d.all(c, `SELECT w.*, COALESCE(s.name, w.who) AS whose FROM wa_push w LEFT JOIN staff s ON s.id = w.staff_id
     WHERE w.fails < 6 AND (w.staff_id IS NULL OR (s.active = 1 AND s.role = 'admin')) ORDER BY w.created_at DESC LIMIT 60`).catch(() => [] as any[])
  if (!rows.length) return 0
  const v = await vapidFor(c, false)
  if (!v) return 0
  let sent = 0
  await Promise.all(whoHears(rows.map(r => ({ who: String(r.whose || ''), mine_only: Number(r.mine_only) })), assigned).slice(0, 30).map(async (i) => {
    const r = rows[i], out = await pushOne(v, { endpoint: String(r.endpoint), p256dh: String(r.p256dh), auth: String(r.auth) }, n)
    if (out.ok) { sent++; await d.run(c, "UPDATE wa_push SET fails = 0, last_ok = datetime('now') WHERE endpoint = ?", r.endpoint) }
    else if (out.gone) await d.run(c, 'DELETE FROM wa_push WHERE endpoint = ?', r.endpoint)
    else await d.run(c, 'UPDATE wa_push SET fails = fails + 1 WHERE endpoint = ?', r.endpoint)
  }))
  return sent
}

// ---------- the page ----------
export const PHONE_MANIFEST = { id: '/whatsapp-app', name: 'WhatsApp Replies · Bharat AI Innovation', short_name: 'BAI Replies', description: 'Read and answer the WhatsApp messages people send to Bharat AI Innovation.',
  start_url: '/whatsapp-app', scope: '/whatsapp-app', display: 'standalone', orientation: 'portrait', background_color: '#0a0e1f', theme_color: '#0a0e1f', lang: 'en-IN',
  icons: [{ src: '/images/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/images/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/images/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }
// Its own small worker, for this page only: it shows the alert and opens the chat on a tap.
export const PHONE_SW = `self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var n = {};
  try { n = e.data ? e.data.json() : {}; } catch (x) { n = {}; }
  e.waitUntil(self.registration.showNotification(n.title || 'A new WhatsApp message', { body: n.body || '', tag: n.tag || 'chat', renotify: true,
    icon: '/images/icon-192.png', badge: '/images/icon-192.png', data: { url: n.url || '/whatsapp-app' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/whatsapp-app';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (list[i].url.indexOf('/whatsapp-app') >= 0 && 'focus' in list[i]) { list[i].navigate(url); return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
`
export function phonePage(version: string): string {
  const v = encodeURIComponent(version)
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow">
<title>WhatsApp Replies · Bharat AI Innovation</title><link rel="manifest" href="/whatsapp-app.webmanifest"><meta name="theme-color" content="#0a0e1f">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="BAI Replies">
<link rel="stylesheet" href="/css/fa-subset.css?v=2"><link rel="stylesheet" href="/css/admin-whatsapp.css?v=${v}">
<style>html,body{margin:0;background:#f4f5f9;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#1e2140}
.wap-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#0a0e1f;color:#fff}
.wap-top b{flex:1;font-size:16px}.wap-top button{background:none;border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:8px;padding:7px 10px;font-size:13px;min-height:36px}
.wap-main{padding:10px 10px calc(24px + env(safe-area-inset-bottom));max-width:1100px;margin:0 auto}
.wap-card{background:#fff;border-radius:12px;padding:18px;max-width:380px;margin:28px auto;box-shadow:0 1px 3px rgba(10,14,31,.12)}
.wap-card h1{font-size:19px;margin:0 0 6px}.wap-card p{font-size:14px;line-height:1.55;color:#555;margin:0 0 14px}
.wap-card label{display:block;font-size:13px;color:#444;margin:0 0 10px}.wap-card input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:11px;border:1px solid #c9cbd8;border-radius:8px;font-size:16px}
.wap-card button{width:100%;padding:12px;border:0;border-radius:9px;background:#0b7a3b;color:#fff;font-size:15px;font-weight:600;min-height:44px}
.wap-err{color:#b3261e;font-size:13px;min-height:18px;margin:8px 0 0}.wap-toast{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:20;padding:12px 14px;border-radius:10px;background:#1e2140;color:#fff;font-size:14px;text-align:center}
.wap-toast.err{background:#b3261e}</style></head>
<body><div class="wap-top"><b>WhatsApp Replies</b><button id="wap-bell" hidden></button><button id="wap-out" hidden>Sign out</button></div>
<div class="wap-main"><div id="wap-login" class="wap-card" hidden><h1>Sign in</h1><p>Use your own Bharat AI admin username and password.</p>
<form id="wap-form"><label>Username<input id="wap-user" autocomplete="username" autocapitalize="none" required></label><label>Password<input id="wap-pass" type="password" autocomplete="current-password" required></label>
<button type="submit">Sign in</button><p class="wap-err" id="wap-err" role="alert"></p></form></div><div id="wap-desk"></div></div>
<script src="/js/admin-whatsapp.js?v=${v}"></script><script src="/js/whatsapp-app.js?v=${v}"></script></body></html>`
}
