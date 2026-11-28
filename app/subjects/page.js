import Link from "next/link";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import { getSubjectsWithCounts } from "@/services/teachers";
import { LEVELS } from "@/lib/levels";

export const metadata = { title: "Subjects — Teacher Connect" };
export const revalidate = 60;

export default async function Page() {
  const subjects = await getSubjectsWithCounts();
  return (
    <>
      <SiteHeader />
      <main className="bg-aurora">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <h1 className="text-4xl font-extrabold">
            All <span className="gradient-text">subjects</span>
          </h1>
          <p className="mt-3 max-w-xl text-ink-600">
            Every level, from primary school to university and professional
            skills.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <Link
                key={l.id}
                href={`/teachers?level=${l.id}`}
                className="glass lift rounded-full px-4 py-1.5 text-xs font-semibold"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {subjects.map((s) => (
              <Link
                key={s.id}
                href={`/subjects/${s.slug}`}
                className="glass lift rounded-full px-4 py-2 text-sm font-semibold"
              >
                {s.name}
                {s.teacherCount > 0 && (
                  <span className="ml-2 text-xs font-normal text-ink-600">
                    {s.teacherCount}
                  </span>
                )}
              </Link>
            ))}
          </div>
          <div className="mt-14 text-center">
            <p className="text-ink-600">Can’t find your subject?</p>
            <Link href="/request-tutor" className="btn-teal mt-3">
              Request a tutor
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
