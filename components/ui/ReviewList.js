import Stars from '@/components/ui/Stars';
import Avatar from '@/components/ui/Avatar';
import { HiChatBubbleLeftEllipsis } from 'react-icons/hi2';

export default function ReviewList({ reviews }) {
  if (!reviews?.length) return (
    <div className="rounded-xl border border-dashed border-ink-200 bg-white/60 p-8 text-center text-ink-600">
      <Stars value={0} size={20} />
      <p className="mt-2 text-sm">No reviews yet. Reviews appear after a student completes a lesson with this teacher.</p>
    </div>
  );
  return (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-xl bg-white/80 p-5 shadow-card backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:shadow-cardHover">
          <div className="flex items-center gap-3">
            <Avatar url={r.reviewer_avatar_url} name={r.reviewer_first_name} size={40} />
            <div className="flex-1"><b className="block text-sm">{r.reviewer_first_name}</b><span className="text-xs text-ink-400">{new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
            <Stars value={r.rating} size={15} />
          </div>
          {r.comment && <p className="mt-3 text-sm leading-relaxed text-ink-600">“{r.comment}”</p>}
          {r.teacher_reply && (
            <div className="mt-3 flex gap-2 rounded-md border-l-4 border-teal-500 bg-teal-100/60 p-3 text-sm">
              <HiChatBubbleLeftEllipsis className="mt-0.5 shrink-0 text-teal-600" size={18} />
              <p><b>Teacher’s reply:</b> {r.teacher_reply}</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
