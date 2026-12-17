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
  const [pdf, setPdf] = useState(null);
  function pick(e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) return toast.error('Please choose a PDF file.');
    if (f.size > 8 * 1024 * 1024) return toast.error('The PDF must be under 8 MB.');
    setPdf(f);
  }
  async function ask(e) {
    e.preventDefault();
    if (text.trim().length < 3 && !pdf) return;
    setBusy(true);
    const supabase = createClient();
    let path = null;
    if (pdf) {
      const { data: { user } } = await supabase.auth.getUser();
      path = `${user.id}/questions/${Date.now()}-${pdf.name.replace(/[^\w.-]/g, '_')}`;
      const up = await supabase.storage.from('verification-docs').upload(path, pdf, { contentType: 'application/pdf' });
      if (up.error) { setBusy(false); return toast.error('Could not upload the PDF. Try again.'); }
    }
    const { error } = await supabase.rpc('ask_verification_question', { p_teacher: teacherId, p_question: text.trim() || null, p_file_path: path, p_file_name: pdf?.name || null });
    setBusy(false);
    if (error) return toast.error(/function .* does not exist|schema cache/i.test(error.message) ? 'Run the latest migrations (019 and 028) in Supabase first.' : friendlyError(error));
    setText(''); setPdf(null); toast.success('Question sent to the teacher.'); router.refresh();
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
          <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">Q: {q.question || 'See the attached PDF'}</p>{q.question_file && <PdfLink id={q.id} kind="question" name={q.question_file_name} />}</div>
            {!q.answered_at && <button type="button" aria-label="Delete question" onClick={() => del(q.id)} className="text-ink-400 hover:text-danger"><HiTrash /></button>}</div>
          {q.answered_at ? <div className="mt-1 text-ink-600">{q.answer && <p><b>A:</b> {q.answer}</p>}{q.answer_file && <PdfLink id={q.id} kind="answer" name={q.answer_file_name} label="Answer (PDF)" />}</div> : <p className="mt-1 text-xs italic text-ink-400">Not answered yet</p>}
        </div>
      ))}
      <form onSubmit={ask} className="flex flex-col gap-2 sm:flex-row">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder="Write a question, e.g. Which topics do you teach for GCE Physics?" className="flex-1 rounded-md border border-ink-200 p-3 text-sm outline-none focus:border-teal-500" />
        <button disabled={busy || (text.trim().length < 3 && !pdf)} className="btn-primary h-11 px-5 text-xs disabled:opacity-50">{busy ? 'Sending…' : 'Ask question'}</button>
      </form>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="btn-ghost inline-flex h-9 cursor-pointer items-center px-4">Attach a PDF (optional)<input type="file" accept="application/pdf,.pdf" className="hidden" onChange={pick} disabled={busy} /></label>
        {pdf && <span className="font-semibold">{pdf.name} <button type="button" onClick={() => setPdf(null)} className="ml-1 text-danger">remove</button></span>}
        <span className="text-ink-400">The question can be text, a PDF, or both.</span>
      </div>
    </div>
  );
}

export function PdfLink({ id, kind, name, label }) {
  return (
    <a href={`/api/verification/file?q=${id}&kind=${kind}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-teal-600 shadow-sm hover:underline">
      📄 {label || 'Open PDF'}{name ? ` · ${name}` : ''}
    </a>
  );
}
