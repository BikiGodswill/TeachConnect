import { priceRange, countOnline, countInPerson, money } from '@/lib/seo';

// Questions and answers for a place and/or subject page. Every number comes from the tutors actually listed.
export function placeFaq({ place, subject, tutors = [], total = tutors.length, exams = [] }) {
  const what = subject ? `${subject} tutor` : 'tutor';
  const whats = subject ? `${subject} tutors` : 'tutors';
  const where = place ? ` in ${place}` : '';
  const n = total;
  const range = priceRange(tutors);
  const out = [];
  out.push([`How do I find a ${what}${where}?`, n > 0
    ? `Browse the ${n} ${n === 1 ? what : whats} listed${where} on this page, compare profiles, prices and reviews, then send a booking request. You pay in the app once the tutor accepts.`
    : `No ${what} is listed${where} yet. Send a tutor request with your subject, level and area, and we will look for a suitable tutor and contact you.`]);
  if (range) out.push([`How much does a ${what}${where} cost?`, range.min === range.max
    ? `${subject ? `${subject} tutors` : 'Tutors'}${where} on Hutors currently charge about ${money(range.min)} per hour.`
    : `${subject ? `${subject} tutors` : 'Tutors'}${where} on Hutors currently charge between ${money(range.min)} and ${money(range.max)} per hour. Each tutor sets their own rate, shown on their profile.`]);
  if (n > 0) out.push([`Can I learn online or at home${where}?`, `${countInPerson(tutors)} of the ${tutors.length} listed ${tutors.length === 1 ? 'tutor offers' : 'tutors offer'} in-person lessons and ${countOnline(tutors)} ${countOnline(tutors) === 1 ? 'teaches' : 'teach'} online. Each profile shows the options.`]);
  if (exams.length) out.push([`Which exams can tutors${where} help with?`, `Tutors can help students preparing for ${exams.slice(0, -1).join(', ')} and ${exams.slice(-1)[0]}. Check each profile for the subjects and levels taught.`]);
  out.push(['Are the tutors verified?', 'Tutors with the Verified badge have submitted identification and qualifications that our team has reviewed.']);
  return out;
}
