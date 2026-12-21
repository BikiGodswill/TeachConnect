// Turns what a person types ("math tutor in douala", "chemistry teacher", "mathamatics") into a subject and/or city.
// Pure functions: no database, no network.
export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const STOP = new Set(['tutor', 'tutors', 'tutoring', 'teacher', 'teachers', 'teach', 'teaching', 'lesson', 'lessons', 'class', 'classes', 'course', 'courses', 'private', 'home',
  'online', 'near', 'me', 'in', 'at', 'for', 'a', 'an', 'the', 'of', 'to', 'and', 'with', 'learn', 'learning', 'find', 'best', 'good', 'need', 'i', 'want', 'looking', 'by', 'my', 'help', 'on', 'from', 'school']);

// Short forms and spellings people use, mapped to the word used in subject names.
const SYN = {
  math: 'mathematics', maths: 'mathematics', mathematic: 'mathematics', mathematiques: 'mathematics', mathematique: 'mathematics',
  eng: 'english', anglais: 'english', phy: 'physics', physic: 'physics', physique: 'physics', chem: 'chemistry', chimie: 'chemistry',
  bio: 'biology', svt: 'biology', eco: 'economics', econ: 'economics', geo: 'geography', hist: 'history', histoire: 'history',
  fr: 'french', francais: 'french', ict: 'computer', it: 'computer', comp: 'computer', computing: 'computer', coding: 'programming', code: 'programming',
  accounts: 'accounting', lit: 'literature', philo: 'philosophy', stats: 'statistics', stat: 'statistics',
};

const lev = (a, b) => {
  if (Math.abs(a.length - b.length) > 1) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

export const words = (q) => norm(q).split(' ').filter((t) => t && !STOP.has(t)).map((t) => SYN[t] || t);

// How well one subject name matches the words typed (0 = not at all).
export function scoreSubject(ws, name) {
  if (!ws.length) return 0;
  const n = norm(name); const nw = n.split(' ');
  const phrase = ws.join(' ');
  if (n === phrase) return 100;
  if (` ${n} `.includes(` ${phrase} `)) return 85;
  if (` ${phrase} `.includes(` ${n} `)) return 80;
  let best = 0;
  for (const t of ws) {
    if (t.length < 3) continue;
    if (nw.includes(t)) best = Math.max(best, 60);
    else if (nw.some((w) => w.startsWith(t))) best = Math.max(best, 50);
    else if (n.includes(t)) best = Math.max(best, 40);
    else if (t.length >= 5 && nw.some((w) => w.length >= 5 && lev(w, t) <= 1)) best = Math.max(best, 45); // one typo
    else if (t.length >= 7 && nw.some((w) => w.length >= 7 && lev(w, t) <= 2)) best = Math.max(best, 42);  // e.g. "mathamatics"
  }
  return best;
}

// Finds the city (if the text names one) and the best subject among the rest of the words.
export function resolveQuery(q, subjects = [], cities = []) {
  const text = ` ${norm(q)} `;
  let city = null;
  for (const c of cities) {
    const cn = norm(c.name);
    if (cn && text.includes(` ${cn} `)) { if (!city || cn.length > norm(city.name).length) city = c; }
  }
  let rest = text;
  if (city) rest = rest.replace(` ${norm(city.name)} `, ' ');
  const ws = words(rest);
  let subject = null; let top = 0;
  for (const s of subjects) { const sc = scoreSubject(ws, s.name); if (sc > top) { top = sc; subject = s; } }
  if (top < 40) subject = null;
  return { subject, city, words: ws };
}

// Several subjects for the suggestion list.
export function suggestSubjects(q, subjects = [], limit = 6) {
  const ws = words(q);
  return subjects.map((s) => ({ s, sc: scoreSubject(ws, s.name) })).filter((x) => x.sc >= 40)
    .sort((a, b) => b.sc - a.sc || a.s.name.length - b.s.name.length).slice(0, limit).map((x) => x.s);
}

const HIDE = new Set(['mathematic', 'mathematics', 'mathematiques', 'mathematique', 'physic', 'comp', 'phy', 'eng', 'code', 'svt', 'fr', 'it']); // too odd to show on a page
// Other ways people write a subject ("Mathematics" -> math, maths). Used to help Google match what people search.
export function aliasesFor(name) {
  const n = norm(name).split(' ');
  const out = new Set();
  for (const [short, full] of Object.entries(SYN)) if (n.includes(full) && short.length >= 3 && short !== full && !n.includes(short) && !HIDE.has(short)) out.add(short);
  return [...out].slice(0, 4);
}
