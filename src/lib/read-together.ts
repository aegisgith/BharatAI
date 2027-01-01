// Our database is in the eastern USA and the team is in India: a read takes a few
// milliseconds there and about a quarter of a second to get there and back. A screen that asks
// thirty small questions one after another waits seven seconds (1 Jan 2027, the WhatsApp desk).
//
// readTogether(c) gives back the same request with a database that waits for everything asked
// in the same moment and sends it as one trip. Helpers work unchanged: they still call
// c.env.DB.prepare(sql).bind(...).all() or .first(). It only helps questions asked side by side
// (Promise.all), not ones that await each other.
//
// Only reads are grouped; anything else goes straight to the database. D1 answers a group all
// or nothing, so when one read in it fails (a table that is not there yet) each is asked again
// alone, and every caller gets its own answer or its own error, as before.

type Ask = { st: any; done: (rows: any[]) => void; fail: (e: unknown) => void }
const MOST = 50 // in one trip

export function readTogether(c: any): any {
  const db = c.env.DB
  let waiting: Ask[] = []
  const rowsOf = (r: any) => (r?.results || []) as any[]
  const alone = async (a: Ask) => { try { a.done(rowsOf(await a.st.all())) } catch (e) { a.fail(e) } }
  const send = async (list: Ask[]) => {
    if (list.length === 1) return alone(list[0])
    let out: any[]
    try { out = await db.batch(list.map(a => a.st)); if (out.length !== list.length) throw new Error('answers missing') } catch { await Promise.all(list.map(alone)); return }
    list.forEach((a, i) => a.done(rowsOf(out[i])))
  }
  const go = () => { const list = waiting; waiting = []; for (let i = 0; i < list.length; i += MOST) void send(list.slice(i, i + MOST)) }
  const ask = (st: any) => new Promise<any[]>((done, fail) => { waiting.push({ st, done, fail }); if (waiting.length === 1) setTimeout(go, 0) })
  const read = (st: any) => ({
    bind: (...args: any[]) => read(st.bind(...args)),
    all: async () => ({ success: true, results: await ask(st), meta: {} }),
    first: async (col?: string) => { const r = (await ask(st))[0]; return r === undefined ? null : col ? r[col] ?? null : r },
  })
  const DB = { prepare: (sql: string) => (/^\s*select\b/i.test(sql) ? read(db.prepare(sql)) : db.prepare(sql)), batch: (list: any[]) => db.batch(list) }
  const env = new Proxy(c.env, { get: (t, k) => (k === 'DB' ? DB : (t as any)[k]) })
  return new Proxy(c, { get: (t, k) => { if (k === 'env') return env; const v = (t as any)[k]; return typeof v === 'function' ? v.bind(t) : v } })
}
