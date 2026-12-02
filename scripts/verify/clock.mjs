// A test clock (2 Dec 2026). Many checks were written while Mumbai 2026 was still ahead: the
// waiting list was open, workshop seats could be switched, /register was a form. The worker
// decides those by the date, so after the event the same checks failed for a reason that is
// not a fault. A test that needs "before the event" imports this first:
//
//   import './clock.mjs';                 // 12 Nov 2026, 11:30 am IST, and time still runs
//   import { clockAt } from './clock.mjs'; clockAt('2026-11-19T04:00:00Z');   // or its own moment
//
// The clock is shifted, not stopped: Date.now() keeps moving from the chosen moment, so
// timers, stamps and "ten minutes ago" in a test behave as they do for real.
// TEST_NOW in the environment overrides the default moment for one run.
const RealDate = Date;
let offset = 0;

class ShiftedDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + offset); }
  static now() { return RealDate.now() + offset; }
}

export function clockAt(iso) {
  const at = RealDate.parse(iso);
  if (!Number.isFinite(at)) throw new Error('clockAt: not a date: ' + iso);
  offset = at - RealDate.now();
  globalThis.Date = ShiftedDate;
  return at;
}
export function clockReal() { offset = 0; globalThis.Date = RealDate; }
export const BEFORE_MUMBAI = '2026-11-12T06:00:00Z';

clockAt(process.env.TEST_NOW || BEFORE_MUMBAI);
