import Link from 'next/link';
import BookingCard from '@/components/bookings/BookingCard';
import Stars from '@/components/ui/Stars';
import { HiStar } from 'react-icons/hi2';

/** Shared by student and parent: lessons waiting for a review, then reviews already given. */
export default async function MyReviews({ db, userId, viewer }) {
  const [{ data: pending }, { data: given }] = await Promise.all([
    db.from('booking_details').select('*').eq('student_id', userId).eq('status', 'COMPLETED').is('review_id', null).order('scheduled_date', { ascending: false }).limit(30),
    db.from('reviews').select('id,rating,comment,teacher_reply,created_at,teacher_id').eq('reviewer_id', userId).order('created_at', { ascending: false }).limit(50),
  ]);
  const ids = [...new Set((given || []).map((r) => r.teacher_id))];
  const { data: teachers } = ids.length ? await db.from('teacher_cards').select('id,full_name').in('id', ids) : { data: [] };
  const name = Object.fromEntries((teachers || []).map((t) => [t.id, t.full_name]));
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold">Reviews & ratings</h1>
        <p className="mt-1 text-sm text-ink-600">Your honest feedback helps other families choose, and helps teachers improve.</p>
      </div>
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><HiStar className="text-brandyellow-500" /> Waiting for your review</h2>
        {pending?.length ? <div className="space-y-4">{pending.map((b) => <BookingCard key={b.id} b={b} viewer={viewer} />)}</div>
          : <div className="card p-8 text-center text-sm text-ink-600">Nothing to review right now. After a lesson is completed it appears here.<br /><Link href="/teachers" className="btn-teal mt-4">Find a teacher</Link></div>}
      </section>
      <section>
        <h2 className="mb-4 text-lg font-bold">Reviews you have given</h2>
        {given?.length ? (
          <ul className="space-y-4">{given.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex items-center justify-between"><Link href={`/teachers/${r.teacher_id}`} className="font-bold hover:text-teal-600">{name[r.teacher_id] || 'Teacher'}</Link><Stars value={r.rating} size={15} /></div>
              {r.comment && <p className="mt-2 text-sm text-ink-600">“{r.comment}”</p>}
              {r.teacher_reply && <p className="mt-3 rounded-md border-l-4 border-teal-500 bg-teal-100/60 p-3 text-sm"><b>Teacher’s reply:</b> {r.teacher_reply}</p>}
            </li>
          ))}</ul>
        ) : <p className="text-sm text-ink-600">You have not reviewed anyone yet.</p>}
      </section>
    </div>
  );
}
