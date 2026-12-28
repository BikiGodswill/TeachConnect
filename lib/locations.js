// Countries and cities for the search pages. Cameroon is the priority market and has curated cities; any other country
// gets its pages automatically as soon as a tutor there is listed (no empty pages are created).
import { slugify, titleCase } from '@/lib/seo';

export const PRIORITY_COUNTRY = 'cameroon';

// Names shown in the teacher profile form. "Other" is not a page; it is handled by typing the name in the city/headline.
export const COUNTRY_NAMES = ['Cameroon', 'Nigeria', 'Ghana', 'Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'South Africa', 'Senegal', "Côte d'Ivoire", 'Gabon', 'Egypt', 'Morocco',
  'United States', 'United Kingdom', 'Canada', 'France', 'Germany', 'India', 'Australia'];

const SLUG_OVERRIDE = { 'united-states': 'usa', 'united-states-of-america': 'usa', usa: 'usa', us: 'usa', 'united-kingdom': 'uk', uk: 'uk', 'great-britain': 'uk', england: 'uk', "cote-d-ivoire": 'cote-d-ivoire' };
export const countrySlug = (name) => { const s = slugify(name || 'Cameroon'); return SLUG_OVERRIDE[s] || s; };
const DISPLAY = { usa: 'United States', uk: 'United Kingdom' };
export const countryName = (slug, stored) => DISPLAY[slug] || COUNTRY_NAMES.find((n) => countrySlug(n) === slug) || titleCase(stored || slug.replace(/-/g, ' '));
export const cityNameOf = (stored) => titleCase(String(stored || '').split(',')[0]);

// Curated information. Only plain, well-known facts; no statistics.
export const CURATED = {
  cameroon: {
    code: 'CM',
    intro: 'Cameroon has English-language and French-language school systems, and students prepare for exams such as the GCE Ordinary and Advanced Level, the BEPC, the Probatoire and the Baccalauréat. Hutors helps students and parents in Cameroon find tutors for school subjects and exam preparation, at home or online.',
    exams: ['GCE Ordinary Level', 'GCE Advanced Level', 'BEPC', 'Probatoire', 'Baccalauréat'],
    cities: {
      buea: { name: 'Buea', region: 'South West Region', areas: ['Molyko', 'Great Soppo', 'Muea'], blurb: 'Buea is the capital of the South West Region and home to the University of Buea in Molyko, so many students live in and around Molyko. Tutors here help with secondary school subjects, GCE preparation and university courses.' },
      kumba: { name: 'Kumba', region: 'South West Region', areas: [], blurb: 'Kumba is a large town in the South West Region with many secondary school students preparing for the GCE. Tutors here teach at home or online.' },
      limbe: { name: 'Limbe', region: 'South West Region', areas: [], blurb: 'Limbe is a coastal town in the South West Region. Tutors here support primary, secondary and exam-class students, at home or online.' },
      douala: { name: 'Douala', region: 'Littoral Region', areas: ['Akwa', 'Bonapriso', 'Bonamoussadi'], blurb: 'Douala is Cameroon’s largest city and its economic centre, with students in both the English and the French school systems. Tutors here teach at home or online.' },
      yaounde: { name: 'Yaoundé', region: 'Centre Region', areas: ['Bastos', 'Biyem-Assi', 'Mvan'], blurb: 'Yaoundé is the capital of Cameroon, with many schools and universities. Tutors here support students at every level, at home or online.' },
      bamenda: { name: 'Bamenda', region: 'North West Region', areas: [], blurb: 'Bamenda is the capital of the North West Region. Students here prepare for the GCE and university courses, and can learn with a tutor online or at home.' },
      bafoussam: { name: 'Bafoussam', region: 'West Region', areas: [], blurb: 'Bafoussam is the capital of the West Region. Students can find tutors for school subjects and exam preparation, online or at home.' },
      nkongsamba: { name: 'Nkongsamba', region: 'Littoral Region', areas: [], blurb: 'Nkongsamba is a town in the Littoral Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      kribi: { name: 'Kribi', region: 'South Region', areas: [], blurb: 'Kribi is a coastal town in the South Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      edea: { name: 'Edéa', region: 'Littoral Region', areas: [], blurb: 'Edéa is a town in the Littoral Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      bertoua: { name: 'Bertoua', region: 'East Region', areas: [], blurb: 'Bertoua is the capital of the East Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      garoua: { name: 'Garoua', region: 'North Region', areas: [], blurb: 'Garoua is the capital of the North Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      maroua: { name: 'Maroua', region: 'Far North Region', areas: [], blurb: 'Maroua is the capital of the Far North Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      ngaoundere: { name: 'Ngaoundéré', region: 'Adamawa Region', areas: [], blurb: 'Ngaoundéré is the capital of the Adamawa Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
      ebolowa: { name: 'Ebolowa', region: 'South Region', areas: [], blurb: 'Ebolowa is the capital of the South Region. Learners here can study with a tutor online, or at home where a tutor is available.' },
    },
  },
};
export const curatedCity = (countrySlugValue, citySlug) => CURATED[countrySlugValue]?.cities?.[citySlug] || null;

// Whether a curated city with no tutors yet may appear in Google. Off: such pages stay reachable for visitors
// (they can request a tutor) but are marked noindex until the first tutor lists there.
export const INDEX_EMPTY_PRIORITY_CITIES = false;
