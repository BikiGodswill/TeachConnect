import Link from "next/link";
import {
  LuCalculator,
  LuAtom,
  LuLanguages,
  LuLaptop,
  LuCog,
  LuBriefcase,
  LuHeartPulse,
  LuUsers,
  LuBookOpen,
  LuScale,
  LuTarget,
  LuSparkles,
  LuShapes,
} from "react-icons/lu";
import Reveal from "@/components/ui/Reveal";
import { LEVELS } from "@/lib/levels";

const icons = {
  calculator: LuCalculator,
  atom: LuAtom,
  languages: LuLanguages,
  laptop: LuLaptop,
  cog: LuCog,
  briefcase: LuBriefcase,
  heart: LuHeartPulse,
  users: LuUsers,
  book: LuBookOpen,
  scale: LuScale,
  target: LuTarget,
  sparkles: LuSparkles,
  shapes: LuShapes,
};
const tints = [
  "bg-lavender-100",
  "bg-peach-100",
  "bg-sky-100",
  "bg-brandyellow-100",
  "bg-teal-100",
];

/** Home: learners pick their LEVEL first, then browse by FIELD. Works for primary school through professional training. */
export default function FieldGrid({ categories = [], subjects = [] }) {
  const count = (c) => subjects.filter((s) => s.category_id === c.id).length;
  return (
    <section id="subjects" className="section scroll-mt-28">
      <Reveal className="text-center">
        <h2 className="section-title squiggle">Learn anything, at any level</h2>
        <p className="mx-auto mt-6 max-w-xl text-ink-600">
          From primary school to university and professional skills. Pick your
          level, then your field.
        </p>
      </Reveal>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {LEVELS.map((l) => (
          <Link
            key={l.id}
            href={`/teachers?level=${l.id}`}
            className="glass lift rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            {l.label}
            <span className="ml-2 hidden text-xs font-normal text-ink-600 sm:inline">
              {l.hint}
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c, i) => {
          const Icon = icons[c.icon] || LuBookOpen;
          return (
            <Reveal key={c.id} delay={(i % 4) * 0.05}>
              <Link
                href={`/subjects#${c.slug}`}
                className={`${tints[i % tints.length]} group flex items-center gap-4 rounded-full px-5 py-4 transition hover:-translate-y-1 hover:shadow-card`}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-navy-900 transition group-hover:scale-110">
                  <Icon size={22} />
                </span>
                <span>
                  <span className="block text-sm font-bold">{c.name}</span>
                  <span className="text-xs text-ink-600">
                    {count(c)} subjects
                  </span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-8 text-center text-sm text-ink-600">
        Can’t see yours? Search any subject above, or{" "}
        <Link
          href="/request-tutor"
          className="font-semibold text-teal-600 hover:underline"
        >
          request a tutor
        </Link>
        .
      </p>
    </section>
  );
}
