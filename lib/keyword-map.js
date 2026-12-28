// Central keyword map: which page owns which search. One primary page per topic, so pages do not compete with each other.
// intent: informational | commercial | transactional | navigational
// status: 'live' (page exists and is indexable), 'live-when-tutors' (page exists, indexed once tutors are listed),
//         'planned' (created automatically when there is real content), 'none' (deliberately no page)
// To add a keyword: add it to `secondary` of the page that owns it. To own a new topic, add a row.
const T = 'transactional', C = 'commercial', I = 'informational', N = 'navigational';

export const STATIC_ROWS = [
  { primary: 'find a tutor', secondary: ['find tutors', 'hire a tutor', 'private tutors', 'qualified tutors', 'verified tutors', 'experienced tutors', 'tutoring services', 'tutoring platform', 'tutoring marketplace', 'tutor near me', 'private lessons'], intent: T, url: '/tutors', type: 'hub', priority: 'high', status: 'live' },
  { primary: 'online tutors', secondary: ['online tutoring', 'online tutor', 'book an online tutor', 'find an online tutor', 'virtual tutor', 'remote tutoring', 'online lessons', 'online private tutor', 'one-on-one online tutoring'], intent: T, url: '/online-tutors', type: 'landing', priority: 'high', status: 'live' },
  { primary: 'tutors in Cameroon', secondary: ['tutor Cameroon', 'private tutors Cameroon', 'online tutors Cameroon', 'home tutors Cameroon', 'tutoring platform Cameroon', 'find a tutor Cameroon', 'verified tutors Cameroon', 'qualified tutors Cameroon', 'academic support Cameroon'], intent: T, url: '/tutors/cameroon', type: 'country', location: 'Cameroon', priority: 'high', status: 'live' },
  { primary: 'become a tutor', secondary: ['register as a tutor', 'tutor registration', 'teacher registration', 'platform for tutors', 'find students as a tutor', 'tutor marketplace'], intent: T, url: '/become-a-tutor', type: 'landing', priority: 'high', status: 'live' },
  { primary: 'teach online', secondary: ['become an online tutor', 'online teaching jobs', 'online tutor jobs', 'tutoring jobs', 'freelance tutor', 'earn money tutoring', 'teach students online', 'teach from home', 'online teaching platform'], intent: C, url: '/teach-online', type: 'guide', priority: 'medium', status: 'live', note: 'A separate /tutor-jobs page is not created: it would repeat this page.' },
  { primary: 'how to become an online tutor', secondary: ['how can I become an online tutor'], intent: I, url: '/blog/how-to-become-an-online-tutor', type: 'article', priority: 'medium', status: 'live' },
  { primary: 'how to find a good tutor', secondary: ['how do I find a good tutor', 'how to choose a tutor', 'how to find a qualified tutor'], intent: I, url: '/blog/how-to-find-the-right-private-tutor', type: 'article', priority: 'medium', status: 'live' },
  { primary: 'how to choose a tutor for my child', secondary: ['best tutor for my child', 'find a tutor for my child', 'help my child with mathematics'], intent: I, url: '/blog/how-parents-can-choose-a-tutor', type: 'article', priority: 'medium', status: 'live' },
  { primary: 'how does online tutoring work', secondary: ['is online tutoring effective', 'can I hire a tutor online'], intent: I, url: '/blog/benefits-of-online-tutoring', type: 'article', priority: 'medium', status: 'live' },
  { primary: 'online tutoring vs home tutoring', secondary: ['home tutor vs online tutor'], intent: I, url: '/blog/online-tutoring-vs-home-tutoring', type: 'article', priority: 'low', status: 'live' },
  { primary: 'benefits of private tutoring', secondary: ['private tutoring benefits'], intent: I, url: '/blog/benefits-of-private-tutoring', type: 'article', priority: 'low', status: 'live' },
  { primary: 'how much does a private tutor cost in Cameroon', secondary: ['tutoring prices', 'tutor hourly rate', 'private tutor prices', 'tutoring cost', 'affordable tutors Cameroon'], intent: I, url: '/blog/how-much-does-a-private-tutor-cost-in-cameroon', type: 'article', priority: 'medium', status: 'live', note: 'Never claims to be the cheapest.' },
  { primary: 'how to find the best mathematics tutor in Cameroon', secondary: ['find a mathematics tutor in Cameroon'], intent: I, url: '/blog/how-to-find-the-best-mathematics-tutor-in-cameroon', type: 'article', location: 'Cameroon', subject: 'Mathematics', priority: 'medium', status: 'live' },
  { primary: 'how to find a home tutor in Buea', secondary: ['home tutor Buea', 'where can I find a tutor in Cameroon'], intent: I, url: '/blog/how-to-find-a-home-tutor-in-buea', type: 'article', location: 'Buea', priority: 'medium', status: 'live' },
  { primary: 'how to prepare for GCE mathematics', secondary: ['GCE revision', 'GCE preparation', 'GCE study help'], intent: I, url: '/blog/best-ways-to-prepare-for-gce-mathematics', type: 'article', priority: 'medium', status: 'live' },
  { primary: 'how to prepare for GCE physics', secondary: ['GCE physics revision'], intent: I, url: '/blog/best-ways-to-prepare-for-gce-physics', type: 'article', subject: 'Physics', priority: 'medium', status: 'live' },
  { primary: 'GCE tutor', secondary: ['GCE tutors', 'GCE tutor Cameroon', 'private tutor for GCE preparation', 'O Level tutor', 'A Level tutor', 'exam preparation tutor'], intent: C, url: '/blog/how-to-find-a-gce-tutor-in-cameroon', type: 'article', location: 'Cameroon', priority: 'medium', status: 'live', note: 'Tutor listings for exam levels are on /tutors/cameroon.' },
  { primary: 'study techniques for university students', secondary: ['university study help'], intent: I, url: '/blog/best-study-techniques-for-university-students', type: 'article', priority: 'low', status: 'live' },
  { primary: 'how to improve your mathematics', secondary: ['improve mathematics grades', 'mathematics homework help'], intent: I, url: '/blog/how-to-improve-your-mathematics', type: 'article', subject: 'Mathematics', priority: 'low', status: 'live' },
  { primary: 'university tutor', secondary: ['university tutors', 'university tutoring', 'undergraduate tutor', 'college tutor', 'STEM tutor'], intent: C, url: '/tutors', type: 'hub', priority: 'medium', status: 'none', note: 'No dedicated page yet: it would only repeat /tutors. Revisit when there are enough university-level tutors.' },
  { primary: 'tutor near me', secondary: ['tutors near me', 'home tutor near me', 'private tutor near me', 'math tutor near me'], intent: T, url: '/tutors', type: 'hub', priority: 'medium', status: 'none', note: 'No artificial "near me" pages. Local pages (city pages) carry the location signal.' },
  { primary: 'tutors in Africa', secondary: ['online tutors Africa', 'tutoring platform Africa', 'tutors in Nigeria', 'tutors in Ghana', 'tutors in Kenya', 'tutors in South Africa', 'tutors in Uganda', 'tutors in Rwanda'], intent: C, url: '/tutors/<country>', type: 'country', priority: 'low', status: 'planned', note: 'Created automatically when the first tutor in that country lists a profile.' },
];

// Subjects that have their own page: /tutors/<slug>. `words` are the other ways people search for it.
export const SUBJECT_KEYWORDS = {
  mathematics: ['math tutor', 'maths tutor', 'online mathematics tutor', 'mathematics lessons', 'algebra tutor', 'calculus tutor', 'statistics tutor', 'GCE mathematics tutor'],
  physics: ['online physics tutor', 'physics lessons', 'mechanics tutor', 'GCE physics tutor'],
  chemistry: ['online chemistry tutor', 'chemistry lessons', 'organic chemistry tutor', 'GCE chemistry tutor'],
  english: ['English teacher', 'online English tutor', 'spoken English tutor', 'learn English online'],
  'computer-science': ['computer tutor', 'online computer science tutor', 'software engineering tutor'],
  programming: ['coding tutor', 'Python tutor', 'JavaScript tutor', 'web development tutor', 'online programming tutor for beginners'],
  biology: ['online biology tutor', 'biology lessons'],
  economics: ['online economics tutor', 'economics lessons'],
  accounting: ['online accounting tutor', 'accounting lessons'],
  french: ['online French tutor', 'French lessons'],
  sociology: ['sociology tutors online', 'online sociology tutor'],
};

// Builds the full table. `subjects` = [{name, slug, teacherCount}], `index` = getLocationIndex().countries
export function buildKeywordMap({ subjects = [], countries = [] }) {
  const rows = STATIC_ROWS.map((r) => ({ ...r }));
  const cameroon = countries.find((c) => c.slug === 'cameroon');
  for (const s of subjects) {
    const live = s.teacherCount > 0;
    rows.push({ primary: `${s.name.toLowerCase()} tutor`, secondary: [`${s.name.toLowerCase()} tutors`, ...(SUBJECT_KEYWORDS[s.slug] || [])], intent: T, url: `/tutors/${s.slug}`, type: 'subject', subject: s.name, priority: SUBJECT_KEYWORDS[s.slug] ? 'high' : 'low', status: live || SUBJECT_KEYWORDS[s.slug] ? 'live' : 'live-when-tutors' });
    if (SUBJECT_KEYWORDS[s.slug]) rows.push({ primary: `${s.name.toLowerCase()} tutor Cameroon`, secondary: [`${s.name.toLowerCase()} tutors in Cameroon`], intent: T, url: `/tutors/cameroon/${s.slug}`, type: 'subject-country', subject: s.name, location: 'Cameroon', priority: 'medium', status: 'live-when-tutors' });
  }
  for (const c of cameroon?.cities || []) {
    rows.push({ primary: `tutors in ${c.name}`, secondary: [`home tutors ${c.name}`, `private tutor ${c.name}`, `online tutor ${c.name}`, `tutoring services ${c.name}`, `private lessons ${c.name}`], intent: T, url: `/tutors/cameroon/${c.slug}`, type: 'city', location: c.name, priority: c.count > 0 || ['buea', 'douala', 'yaounde', 'kumba'].includes(c.slug) ? 'high' : 'low', status: c.count > 0 ? 'live' : 'live-when-tutors', tutors: c.count });
  }
  rows.push({ primary: '<subject> tutor <city>', secondary: ['e.g. mathematics tutor Buea'], intent: T, url: '/tutors/cameroon/<city>/<subject>', type: 'subject-city', priority: 'medium', status: 'live-when-tutors', note: 'Exists and is indexed only where at least one tutor teaches that subject in that city; otherwise 404.' });
  return rows;
}
