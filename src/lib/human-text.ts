/**
 * "No AI slop" (the owner, 28 December 2026): what our apps write must read as
 * if one of our people typed it. This file is the part that can be enforced
 * without a model, and the rules every model is given.
 *
 *   - no dash as a pause: "Thank you — glad" becomes "Thank you, glad"
 *   - no dash as a range: "28–29 July" becomes "28 and 29 July", "10:00–18:00" becomes "10:00 to 18:00"
 *   - no dash as a list mark: "- one" becomes "• one"
 *   - short month names: "13 January" becomes "13 Jan"
 *
 * Kept as they are: links, email addresses, merge fields ({{...}}), open marks
 * ([FILL: ...]), quoted lines (> ...), hyphens inside words, phone, receipt and
 * booth numbers, ISO dates, and in HTML everything that is not visible text.
 *
 * Pure, no imports. The SAME file lives in three repositories: AImailPilot
 * (shared/human-text.ts), the Bharat AI app and the Bell Awards app
 * (src/lib/human-text.ts). Change all three together.
 */

export interface HmtOptions {
  /** Also treat a plain hyphen with spaces around it as a pause. Off for text that holds names people typed ("Assessfy - AI platform"). */
  hyphen?: boolean;
}

/** One change: replace [start, end) of the text with `to`. */
export interface HmtEdit { start: number; end: number; to: string }

const HMT_SHORT: Record<string, string> = {
  January: 'Jan', February: 'Feb', August: 'Aug', September: 'Sep', October: 'Oct', November: 'Nov', December: 'Dec',
};
const HMT_LONG = Object.keys(HMT_SHORT).join('|');
const HMT_MONTH = `(?:${HMT_LONG}|March|April|May|June|July|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)`;
const HMT_DAY = '(?:Mon|Tues?|Wed(?:nes)?|Thu(?:rs)?|Fri|Sat(?:ur)?|Sun)(?:day)?';

// Never touched: links, addresses, merge fields, open marks.
const HMT_KEEP = /https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\{\{[^}]*\}\}|\[FILL[^\]]*\]/g;
// A long dash with or without spaces, a double or single hyphen only with spaces on both sides.
const HMT_DASH = /[^\S\n]*[–—][^\S\n]*|[^\S\n]+--?[^\S\n]+/g;
const HMT_MARK = /^([^\S\n]*)([-–—*]|--)(?:[^\S\n]+(?=\S)|(?<=[–—])(?=\S))/;
const HMT_BULLET = /^[^\S\n]*(?:[•·▪◦‣*–—-]|\d{1,2}[.)])[^\S\n]+\S/;
// A bare month is shortened only where it clearly is a date ("in January", "next February"), not in a name.
const HMT_MONTH_WORD = new RegExp(
  `(?<![\\p{L}\\p{N}_-])(?:(?<=\\d(?:st|nd|rd|th)?[^\\S\\n]+(?:of[^\\S\\n]+)?)(${HMT_LONG})|(${HMT_LONG})(?=[^\\S\\n]+\\d)`
  + `|(?<=\\b(?:in|by|on|until|till|from|since|before|after|during|of|to|and|or|next|last|this|early|mid|late|end)[^\\S\\n]+)(${HMT_LONG}))(?![\\p{L}\\p{N}_]|['’]s\\b)`, 'gu');

const HMT_NUM_LEFT = /((?:₹|Rs\.?|INR|USD|\$|€|£)[^\S\n]?)?(\d[\d,]*(?:[.:]\d+)?)((?:st|nd|rd|th|%|\+)?(?:[^\S\n]?(?:am|pm|a\.m\.|p\.m\.|lakhs?|crores?|k))?)$/i;
const HMT_NUM_RIGHT = /^((?:₹|Rs\.?|INR|USD|\$|€|£)[^\S\n]?)?(\d[\d,]*(?:[.:]\d+)?)((?:st|nd|rd|th|%|\+)?(?:[^\S\n]?(?:am|pm|a\.m\.|p\.m\.|lakhs?|crores?|k))?)/i;
const HMT_DATE_LEFT = new RegExp(`(?:\\b${HMT_MONTH}|\\b${HMT_DAY}|\\b${HMT_MONTH}[^\\S\\n]+\\d{1,2}(?:st|nd|rd|th)?|\\b\\d{1,2}(?:st|nd|rd|th)?[^\\S\\n]+${HMT_MONTH}(?:[^\\S\\n]+\\d{4})?)$`);
const HMT_DATE_RIGHT = new RegExp(`^(?:${HMT_MONTH}|${HMT_DAY}|\\d{1,2}(?:st|nd|rd|th)?[^\\S\\n]+${HMT_MONTH})\\b`);

// Nothing in here = nothing to change: most of what passes through is left at once.
const HMT_MAYBE = new RegExp(`[–—]|&(?:[mn]dash|#821[12]|#x201[34]);|[-*]\\s|\\d(?:st|nd|rd|th)?-\\d|${HMT_LONG}`, 'i');

const HMT_LETTER_END = new RegExp('\\p{L}$', 'u');
const HMT_LETTER_START = new RegExp('^\\p{L}', 'u');
// "28-29 July" typed with a plain hyphen.
const HMT_DAYS = new RegExp(`(?<![\\w/.,-])(\\d{1,2})(?:st|nd|rd|th)?-(\\d{1,2})(?:st|nd|rd|th)?(?=[^\\S\\n]+(?:of[^\\S\\n]+)?${HMT_MONTH}\\b)`, 'g');
const HMT_THEN_MONTH = new RegExp(`^[^\\S\\n]+(?:of[^\\S\\n]+)?${HMT_MONTH}\\b`);

// "Never share it — we will not ask for it" is two sentences, not a comma: a new clause starts with its own subject.
const HMT_CLAUSE = /^(?:(?:we|you|they|he|she|it|there|I)(?:['’](?:re|ll|ve|s|d|m))?[^\S\n]+(?!and\b|or\b|too\b|included\b)\S|(?:this|that)(?:['’]s|[^\S\n]+(?:is|was|will|means|helps|gives|part|way))\b)/;
const HMT_OPENS = /^(?:if|when|once|as|while|since|because|although|though|after|before|until|unless|whether|whatever|wherever|for|with|without|in|on|at|to|from|by|and|but|so|or|both|either)\b/i;
const HMT_PAUSE = /[–—]|\s--?\s/;

/** Does a new sentence start after this pause? `left` and `right` are the line on both sides of it. */
function hmtNewSentence(left: string, right: string): boolean {
  if (!HMT_CLAUSE.test(right)) return false;
  const before = left.split(/[.!?:;]["'’”)]?\s/).pop()!.trim();
  if (HMT_PAUSE.test(before) || HMT_PAUSE.test(right.split(/[.!?;]/)[0])) return false;          // one of a pair: "Our jury — we choose it with care — meets"
  if ((before.match(/\(/g) || []).length > (before.match(/\)/g) || []).length) return false;    // inside brackets
  return before.split(/\s+/).length >= 3 && !HMT_OPENS.test(before) && !/,\s/.test(right.split(/\s+/).slice(0, 2).join(' '));
}

/** What stands in place of one dash. `null` = leave it. */
function hmtDash(dash: string, left: string, right: string, isItem: boolean): string | null {
  const spaced = /^\s/.test(dash) && /\s$/.test(dash);
  const long = dash.includes('—');
  if (!left.trim()) return '';
  if (!right.trim()) return left.endsWith(':') ? ' -' : '';                                            // "Company: —" = nothing given
  // "10 to 18", but no English word inside a Hindi or Tamil sentence: "28-29 जुलाई".
  const range = /[\u0900-\u0dff]/.test(left.slice(-12) + right.slice(0, 12)) ? '-' : ' to ';

  // Numbers: "28–29 July", "10:00 – 18:00", "Rs 25,000–95,000".
  const l = HMT_NUM_LEFT.exec(left), r = HMT_NUM_RIGHT.exec(right);
  if (l && r) {
    const num = (s: string) => Number(s.replace(/,/g, '').replace(':', '.'));
    // Two days in a row: "28 and 29 July".
    if (range !== '-' && !l[1] && num(r[2]) === num(l[2]) + 1 && num(r[2]) <= 31 && HMT_THEN_MONTH.test(right.slice(r[0].length))) return ' and ';
    if (!spaced) {
      if (/^(?:19|20)\d\d$/.test(l[2]) && /^\d\d$/.test(r[2]) && !l[1]) return '-';                 // 2026-27
      if (/[/\\-]$/.test(left.slice(0, l.index)) || /^[/\\-]/.test(right.slice(r[0].length)) || r[2].length > 5 && !r[2].includes(',')) return '-';   // receipt and phone numbers
      return range;
    }
    const time = (m: RegExpExecArray) => m[2].includes(':') || /[ap]\.?m/i.test(m[3]);
    if ((time(l) && time(r)) || (l[1] && r[1]) || (!long && num(l[2]) < num(r[2]))) return range;
  }
  if (HMT_DATE_LEFT.test(left) && HMT_DATE_RIGHT.test(right)) return range;                         // "Mon – Sat", "28 July – 2 August"
  if (!/\s/.test(dash) && !long && HMT_LETTER_END.test(left) && HMT_LETTER_START.test(right)) return '-';        // "India–Japan"

  // A pause.
  if (/[.!?]["'’”)]?$/.test(left)) return ' ';
  if (/[,;:([]$/.test(left)) return /[([]$/.test(left) ? '' : ' ';
  if (/^[.,;:!?)\]]/.test(right)) return '';
  const words = left.trim().split(/\s+/).length;
  if (!/[.,;:!?]/.test(left) && ((isItem && words <= 6) || (words <= 4 && /^(?:https?:|www\.)/.test(right)))) return ': ';   // "• Booth — 9 sqm", "Form — https://..."
  return ', ';
}

/**
 * All changes for a text. `skipMark(lineStart)` = this line is already an item
 * of an HTML list, so its typed list mark is removed instead of replaced.
 */
export function hmtEdits(text: string, opts: HmtOptions = {}, skipMark?: (lineStart: number) => boolean): HmtEdit[] {
  const edits: HmtEdit[] = [];
  const hyphen = opts.hyphen !== false;
  const lines: Array<{ at: number; s: string }> = [];
  for (let at = 0; at <= text.length;) {
    const nl = text.indexOf('\n', at);
    const end = nl < 0 ? text.length : nl;
    lines.push({ at, s: text.slice(at, end) });
    at = end + 1;
  }
  const near = (i: number, step: number): string => {
    for (let k = i + step; k >= 0 && k < lines.length; k += step) if (lines[k].s.trim()) return lines[k].s;
    return '';
  };
  for (let i = 0; i < lines.length; i++) {
    const { at, s } = lines[i];
    if (!s.trim() || /^\s*>/.test(s)) continue;
    if (/^\s*[–—]\s*$/.test(s)) {                                                                     // an empty cell of a table: "—"
      const k = s.search(/[–—]/);
      edits.push({ start: at + k, end: at + k + 1, to: '-' });
      continue;
    }
    const kept: Array<[number, number]> = [];
    for (const m of Array.from(s.matchAll(HMT_KEEP))) kept.push([m.index!, m.index! + m[0].length]);
    const isKept = (a: number, b: number) => kept.some(([x, y]) => a < y && b > x);

    let from = 0;
    const mark = HMT_MARK.exec(s);
    const inList = HMT_BULLET.test(near(i, -1)) || HMT_BULLET.test(near(i, 1));
    if (mark) {
      from = mark[0].length;
      const rest = s.slice(from).trim();
      const start = at + mark[1].length;
      const isLast = !near(i, 1);
      if (skipMark?.(at)) edits.push({ start, end: at + from, to: '' });
      else if (inList) edits.push({ start, end: at + from, to: '• ' });
      else if (mark[2] === '*') from = 0;                                                             // "* Terms apply" is a footnote
      else if (mark[2] !== '-' || (isLast && rest.split(/\s+/).length <= 4)) edits.push({ start, end: at + from, to: '' });   // "— Bhupesh"
      else edits.push({ start, end: at + from, to: '• ' });
    } else {
      const b = HMT_BULLET.exec(s);
      if (b) from = b[0].length - 1;
    }
    const isItem = from > 0 || !!skipMark?.(at);

    let first = true;
    for (const m of Array.from(s.matchAll(HMT_DASH))) {
      const a = m.index!, b = a + m[0].length;
      if (a < from || isKept(a, b)) continue;
      if (!/[–—]/.test(m[0]) && !hyphen) continue;
      const to = hmtDash(m[0], s.slice(from, a), s.slice(b), isItem && first);
      first = false;
      if (to === ', ' && hmtNewSentence(s.slice(from, a), s.slice(b))) {
        edits.push({ start: at + a, end: at + b, to: '. ' }, { start: at + b, end: at + b + 1, to: s[b].toUpperCase() });
      } else if (to !== null && to !== m[0]) edits.push({ start: at + a, end: at + b, to });
    }
    for (const m of Array.from(s.matchAll(HMT_DAYS))) {
      const a = m.index! + m[0].indexOf('-');
      if (!isKept(a, a + 1) && Number(m[1]) < Number(m[2])) edits.push({ start: at + a, end: at + a + 1, to: Number(m[2]) === Number(m[1]) + 1 ? ' and ' : ' to ' });
    }
    for (const m of Array.from(s.matchAll(HMT_MONTH_WORD))) {
      const a = m.index!, b = a + m[0].length;
      if (!isKept(a, b)) edits.push({ start: at + a, end: at + b, to: HMT_SHORT[m[0]] });
    }
  }
  return edits.sort((x, y) => x.start - y.start);
}

/** Plain text, cleaned. Never throws; a problem returns the text as it was. */
export function humanText(text: string | null | undefined, opts: HmtOptions = {}): string {
  const src = String(text ?? '');
  if (!src || !HMT_MAYBE.test(src)) return src;
  try {
    let out = '', at = 0;
    for (const e of hmtEdits(src, opts)) { out += src.slice(at, e.start) + e.to; at = e.end; }
    return out + src.slice(at);
  } catch { return src; }
}

const HMT_BLOCK = /^<\/?(?:p|div|br|li|ul|ol|tr|td|th|table|tbody|thead|h[1-6]|blockquote|hr|section|article|header|footer|center|body|html|head|title|pre|address)\b/i;
const HMT_PIECE = /<!--[\s\S]*?-->|<(script|style|pre|code|textarea)\b[\s\S]*?<\/\1\s*>|<[^>]+>|&(?:#\d+|#x[\da-f]+|\w+);|[\s\S]/gi;
const HMT_ENTITY: Record<string, string> = { ndash: '–', mdash: '—', nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', bull: '•', middot: '·' };

/** Is this HTML (and not a text that happens to hold a "<")? */
export const hmtLooksHtml = (s: string): boolean => /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?\/?>/i.test(s);

/**
 * HTML, cleaned: only visible text changes. Tags, attributes (links!), comments,
 * style and script stay byte for byte. Never throws.
 */
export function humanHtml(html: string | null | undefined, opts: HmtOptions = {}): string {
  const src = String(html ?? '');
  if (!src || !HMT_MAYBE.test(src)) return src;
  try {
    // The visible text, and for each of its characters the place in the HTML.
    let plain = '';
    const from: number[] = [], to: number[] = [];
    const items = new Set<number>();
    const put = (ch: string, a: number, b: number) => { for (let k = 0; k < ch.length; k++) { plain += ch[k]; from.push(a); to.push(k === ch.length - 1 ? b : a); } };
    let quote = 0, pre = '', preDepth = 0;                                                            // inside white-space:pre-wrap a line break is a line
    for (const m of Array.from(src.matchAll(HMT_PIECE))) {
      const t = m[0], a = m.index!, b = a + t.length;
      if (t[0] === '<' && t.length > 1) {
        if (/^<blockquote\b/i.test(t)) quote++;
        else if (/^<\/blockquote\b/i.test(t)) quote = Math.max(0, quote - 1);
        const tag = /^<(\/?)([a-z][a-z0-9]*)/i.exec(t);
        if (tag && preDepth && tag[2].toLowerCase() === pre && !t.endsWith('/>')) preDepth += tag[1] ? -1 : 1;
        else if (tag && !preDepth && !tag[1] && /white-space\s*:\s*pre/i.test(t)) { pre = tag[2].toLowerCase(); preDepth = 1; }
        if (HMT_BLOCK.test(t) || m[1]) {
          put('\n', a, a);
          if (/^<li\b/i.test(t)) items.add(plain.length);
          if (quote) put('>', a, a);                                                                  // quoted mail stays as it was written
        }
      } else if (t[0] === '&' && t.length > 1) {
        const n = t.slice(1, -1);
        const code = /^#x/i.test(n) ? parseInt(n.slice(2), 16) : n[0] === '#' ? parseInt(n.slice(1), 10) : 0;
        put(code ? (code < 0x10000 ? String.fromCharCode(code) : '\ufffd') : HMT_ENTITY[n] || '\ufffd', a, b);
      } else put(/\s/.test(t) && t !== '\u00a0' && !(t === '\n' && preDepth) ? ' ' : t, a, b);
    }
    let out = '', at = 0;
    for (const e of hmtEdits(plain, opts, (ls) => items.has(ls))) {
      for (let k = e.start; k < e.end; k++) {
        out += src.slice(at, from[k]) + (k === e.start ? e.to.replace('•', '&#8226;') : '');
        at = to[k];
      }
    }
    return out + src.slice(at);
  } catch { return src; }
}

/** Text or HTML, whichever it is. */
export const humanAny = (s: string, opts: HmtOptions = {}): string => (hmtLooksHtml(s) ? humanHtml(s, opts) : humanText(s, opts));

/** The rules for every prompt that writes something a customer will read. */
export const HUMAN_STYLE_RULES = [
  'WRITE LIKE A PERSON (house rule for everything we send):',
  '- Never use a dash as a pause, for a range or as a list mark. Use a comma, a full stop, or a word ("28 and 29 July", "10 am to 6 pm").',
  '- Three or more items: a list, one item per line, each line starts with "• ".',
  '- Short month names: Jan, Feb, Aug, Sep, Oct, Nov, Dec. March, April, May, June and July stay as they are.',
  '- Whole, polite, simple sentences, as a busy and kind colleague would type them. Vary their length.',
  '- No phrases that sound machine-written: delve, leverage, seamless, robust, elevate, unlock, empower, "I hope this finds you well", "in today\'s fast-paced world", "not just X but Y". No neat groups of three, no closing summary.',
].join('\n');
