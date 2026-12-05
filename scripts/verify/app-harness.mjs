// Local harness on :8770 for browser-delegate.cjs: /app rendered by the built worker, canned /api with
// injection payloads (window.__xss* flags). Started automatically by run-all.mjs.
// Local harness: the real built /app page, static assets from public/, and a
// canned API. Payload strings carry script-injection attempts that set
// window.__xss* flags if they ever execute.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const worker = (await import(pathToFileURL(join(ROOT, 'dist', '_worker.js')).href + '?' + Date.now())).default;
const env = new Proxy({ ADMIN_SECRET: 'h', SESSION_SECRET: 'h' }, { get: (t, k) => (k in t ? t[k] : undefined) });
const ctx = { waitUntil() {}, passThroughOnException() {} };
const PORT = Number(process.env.HARNESS_PORT || 8770);

const USER = { id: 5, event_id: 1, name: 'Asha Rao', email: 'asha@example.com', company: 'Acme AI', job_title: 'CTO',
  badge_type: 'Delegate Pass', payment_status: 'paid', avatar_url: '', city: 'Mumbai', industry: 'Software & SaaS',
  mobile: '9999999999', networking_goals: 'hire', main_event: 1, bio: '', interests: 'ml,fintech' };
const PEOPLE = [
  { id: 9, event_id: 1, name: 'Ravi <img src=x onerror="window.__xss1=1">', company: 'Beta "Corp"', job_title: 'VP <b>Eng</b>',
    interests: 'ml,<img src=x onerror="window.__xss2=1">', bio: '<img src=x onerror="window.__xss6=1">bio', badge_type: 'Delegate Pass',
    linkedin_url: 'javascript:window.__xss7=1', avatar_url: '', city: 'Mumbai', industry: 'Software & SaaS' },
  { id: 10, event_id: 1, name: "Kiran O'Brien", company: 'Gamma', job_title: 'Founder', interests: 'fintech', bio: '', badge_type: 'VIP Pass', avatar_url: '' },
];
const THREADS = [{ id: 9, name: 'Ravi <img src=x onerror="window.__xss3=1">', company: 'Beta', avatar_url: '',
  last_content: 'hi <img src=x onerror="window.__xss4=1">', last_at: '2026-09-17 10:00:00', unread: 2 }];
const MSGS = [{ id: 1, sender_id: 9, receiver_id: 5, content: '<img src=x onerror="window.__xss5=1">hello there', created_at: '2026-09-17 10:00:00', is_read: 0 }];

// Meetings, connections and booths carry payloads too (2 Nov 2026): their titles,
// names, statuses, locations, notes and booth text were drawn unescaped on the
// Inbox, the Me page, the activity timeline and the Exhibition tab.
const X = (n) => '<img src=x onerror="window.__xss' + n + '=1">';
const MEETINGS = [
  { id: 31, event_id: 1, requester_id: 9, requestee_id: 5, requester_name: 'Ravi ' + X(20), requester_company: 'Beta ' + X(21), requestee_name: 'Asha Rao', requestee_company: 'Acme AI',
    title: 'Intro ' + X(22), status: 'pending', meeting_time: '2026-11-20 11:00', duration_minutes: '15' + X(23), location: 'Hall ' + X(24), notes: 'Note ' + X(25), created_at: '2026-11-01 10:00:00' },
  { id: 32, event_id: 1, requester_id: 5, requestee_id: 10, requester_name: 'Asha Rao', requester_company: 'Acme AI', requestee_name: "Kiran O'Brien", requestee_company: 'Gamma',
    title: 'Catch up', status: X(26), meeting_time: '2026-11-21 12:00', duration_minutes: 30, location: '', notes: '', created_at: '2026-11-01 11:00:00' },
];
const CONNS = [
  { id: 41, from_attendee_id: 9, to_attendee_id: 5, status: 'pending', other_id: 9, other_name: 'Ravi ' + X(27), other_company: 'Beta ' + X(28), other_job_title: 'VP', message: 'Hello', created_at: '2026-11-01 09:00:00' },
  { id: 42, from_attendee_id: 5, to_attendee_id: 10, status: X(29), other_id: 10, other_name: "Kiran O'Brien", other_company: 'Gamma', created_at: '2026-11-01 08:00:00' },
];
const BOOTHS = [{ exhibitor_id: 1, company_name: 'Booth ' + X(30), booth_number: X(31), category: X(32), visited_at: '2026-11-01 12:00:00' }];
const EXHIBITORS = [{ id: 1, event_id: 1, company_name: 'Exhib Co', booth_number: X(33), booth_size: X(34), description: X(35), category: 'AI',
  products: 'Vision,' + X(37), website_url: 'javascript:window.__xss38=1', visitor_count: 3 }];

// People waiting for an answer, on Home (6 Dec 2026): names, notes, places and the photo address
// carry payloads too. An answer from the card takes the request off the list, as the server does.
const ANSWERED = new Set();
const WAITING = () => ({
  connections: [{ id: 41, other_id: 9, name: 'Ravi ' + X(39), company: 'Beta ' + X(40), job_title: 'VP', message: 'Hello ' + X(41), avatar_url: 'https://x.example/a.png" onerror="window.__xss42=1', created_at: '2026-11-01 09:00:00' }]
    .filter((r) => !ANSWERED.has('c' + r.id)),
  meetings: [{ id: 31, other_id: 9, name: 'Ravi ' + X(43), company: 'Beta', job_title: '', title: 'Intro', meeting_time: '2099-11-20 11:00', location: 'Hall ' + X(44), created_at: '2026-11-01 10:00:00' }]
    .filter((r) => !ANSWERED.has('m' + r.id)),
});

const api = (method, path, url, body = '') => {
  const p = path;
  if (method === 'POST' && p === '/api/events/1/attendees/register') return USER;
  if (p === '/api/attendees/5/meetings') return MEETINGS;
  if (p === '/api/attendees/5/connections') return CONNS;
  if (p === '/api/events/1/exhibitors') return EXHIBITORS;
  if (p === '/api/events/1/exhibitors/categories') return ['AI', "AI'); window.__xss36=1; ('"];
  if (p === '/api/events/1') return { id: 1, name: 'Bharat AI Innovation 2026', start_date: '2026-11-20', end_date: '2026-11-21', venue: 'WTC Mumbai' };
  if (p === '/api/events/1/stats') return { attendees: null, sessions: 1 };
  if (p === '/api/events/1/sessions') return [{ id: 1, title: 'Keynote', start_time: '2099-11-20 10:00', end_time: '2099-11-20 11:00', hall: 'Homi J. Bhabha Hall', session_type: 'keynote' }];
  if (p === '/api/events/1/announcements') return [{ id: 1, title: 'Welcome <img src=x onerror="window.__xss8=1">', content: 'Doors open', created_at: '2026-09-17 10:00:00', pinned: 1 }];
  if (p === '/api/events/1/attendees') return { __headers: { 'X-Has-More': '0' }, body: PEOPLE };
  if (p === '/api/events/1/attendee-filters') return { industries: ['Software & SaaS'], cities: ['Mumbai'], roles: [], interests: [] };
  if (p === '/api/events/1/suggested-attendees') return [];
  if (p === '/api/attendees/5') return USER;
  if (p === '/api/attendees/9') return PEOPLE[0];
  if (p === '/api/attendees/10') return PEOPLE[1];
  if (p === '/api/attendees/5/dashboard') return { profile: USER, stats: { connectionsAccepted: 0, connectionsPending: 0, meetings: 0, messages: 0 }, connections: [], meetings: [], recentConnections: [], upcomingMeetings: MEETINGS, visitedBooths: BOOTHS };
  if (p === '/api/attendees/5/waiting') { const w = WAITING(); return { ...w, total: w.connections.length + w.meetings.length }; }
  if (p === '/api/attendees/5/unread') { const w = WAITING(), r = w.connections.length + w.meetings.length; return { count: 2 + r, messages: 2, requests: r }; }
  if (method === 'PUT' && (p === '/api/connections/41' || p === '/api/meetings/31') && /"(accepted|declined)"/.test(body)) { ANSWERED.add((p.includes('connections') ? 'c' : 'm') + p.split('/').pop()); return { success: true }; }
  if (p === '/api/attendees/5/threads') return THREADS;
  if (p === '/api/messages/5/9') return MSGS;
  if (method === 'POST' && p === '/api/messages') return { id: 2, success: true };
  if (p === '/api/attendees/5/main-event') return { main_event: 1, answered_at: null };
  if (p === '/api/attendees/5/certificate-eligibility') return { eligible: false, reason: 'Later' };
  if (p === '/api/attendees/5/panels') return [];
  if (method === 'GET') return [];
  return { success: true };
};

const TYPES = { '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:' + PORT);
  try {
    if (url.pathname === '/app' || url.pathname === '/app.js' || url.pathname === '/admin' || url.pathname === '/admin.js') {
      const r = await worker.fetch(new Request('https://bharataiinnovation.com' + url.pathname), env, ctx);
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'text/html; charset=utf-8' });
      return res.end(await r.text());
    }
    if (url.pathname.startsWith('/api/')) {
      let body = '';
      for await (const chunk of req) body += chunk;
      const out = api(req.method, url.pathname, url, body);
      const headers = { 'Content-Type': 'application/json', ...(out && out.__headers ? out.__headers : {}) };
      res.writeHead(200, headers);
      return res.end(JSON.stringify(out && out.__headers ? out.body : out));
    }
    const file = join(ROOT, 'public', decodeURIComponent(url.pathname));
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
    return res.end(data);
  } catch (e) {
    res.writeHead(404); res.end('not found');
  }
}).listen(PORT, () => console.log('harness on http://localhost:' + PORT));
