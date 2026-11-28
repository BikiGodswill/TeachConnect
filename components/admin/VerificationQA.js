'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { HiTrash } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';
import { friendlyError } from '@/lib/errors';

/** Admin: write questions to a teacher, see the answers. Approve only after the open ones are answered. */
export default function VerificationQA({ teacherId, questions = [] }) {
  const router = useRouter();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  async function ask(e) {
    e.preventDefault();
    if (text.trim().length < 3) return;
    setBusy(true);
    const { error } = await createClient().rpc('ask_verification_question', { p_teacher: teacherId, p_question: text });
    setBusy(false);
    if (error) return toast.error(/function .* does not exist|schema cache/i.test(error.message) ? 'Run migration 019 in Supabase first.' : friendlyError(error));
    setText(''); toast.success('Question sent to the teacher.'); router.refresh();
  }
  async function del(id) {
    const { error } = await createClient().rpc('delete_verification_question', { p_id: id });
    if (error) return toast.error(friendlyError(error));
    router.refresh();
  }
  const open = questions.filter((q) => !q.answered_at).length;
  return (
    <div className="space-y-3 rounded-lg border border-ink-200 bg-white/60 p-4">
      <h3 className="text-sm font-bold">Questions for this teacher {open > 0 && <span className="ml-2 rounded-full bg-brandyellow-400 px-2 py-0.5 text-xs">{open} waiting for an answer</span>}</h3>
      {questions.map((q) => (
        <div key={q.id} className="rounded-md bg-sky-50 p-3 text-sm">
          <div className="flex items-start justify-between gap-3"><p className="font-semibold">Q: {q.question}</p>
            {!q.answered_at && <button type="button" aria-label="Delete question" onClick={() => del(q.id)} className="text-ink-400 hover:text-danger"><HiTrash /></button>}</div>
          {q.answered_at ? <p className="mt-1 text-ink-600"><b>A:</b> {q.answer}</p> : <p className="mt-1 text-xs italic text-ink-400">Not answered yet</p>}
        </div>
      ))}
      <form onSubmit={ask} className="flex flex-col gap-2 sm:flex-row">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder="Write a question, e.g. Which topics do you teach for GCE Physics?" className="flex-1 rounded-md border border-ink-200 p-3 text-sm outline-none focus:border-teal-500" />
        <button disabled={busy || text.trim().length < 3} className="btn-primary h-11 px-5 text-xs disabled:opacity-50">{busy ? 'Sending…' : 'Ask question'}</button>
      </form>
    </div>
  );
}
