'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { friendlyError } from '@/lib/errors';
import { HiCheckBadge, HiShieldCheck } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';

const TYPES = [['INTRO_VIDEO', 'Introduction video'], ['NATIONAL_ID', 'National ID'], ['PASSPORT', 'Passport'], ['ACADEMIC_CERT', 'Academic certificate'], ['PROFESSIONAL_CERT', 'Professional certificate'], ['OTHER', 'Other']];
const STATUS_COPY = {
  NOT_SUBMITTED: 'Upload an ID, at least one certificate and a short video of yourself, then submit for review.',
  PENDING: 'Submitted. Our team will start reviewing soon.',
  UNDER_REVIEW: 'Our team is reviewing your documents.',
  VERIFIED: 'You are verified. Students see your badge.',
  REJECTED: 'Your documents were not accepted. Upload new ones and resubmit.',
};
const MAX = 8 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;

export default function VerificationPanel({ userId, status = 'NOT_SUBMITTED', docs, questions = [] }) {
  const router = useRouter();
  const [type, setType] = useState('NATIONAL_ID');
  const [busy, setBusy] = useState(false);
  const hasVideo = docs.some((d) => d.doc_type === 'INTRO_VIDEO');
  const hasId = docs.some((d) => ['NATIONAL_ID', 'PASSPORT'].includes(d.doc_type));
  const hasCert = docs.some((d) => ['ACADEMIC_CERT', 'PROFESSIONAL_CERT'].includes(d.doc_type));
  const [done, setDone] = useState(false);
  const locked = ['PENDING', 'UNDER_REVIEW', 'VERIFIED'].includes(status);

  async function upload(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (file.size > MAX) return toast.error('Files must be under 8 MB.');
    if (!/^(image\/|application\/pdf)/.test(file.type)) return toast.error('Upload an image or PDF.');
    return save(file, type);
  }

  async function uploadVideo(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (!/^video\//.test(file.type)) return toast.error('Please choose or record a video.');
    if (file.size > MAX_VIDEO) return toast.error('The video is too large (max 50 MB). Record about 1 minute, or lower the video quality.');
    return save(file, 'INTRO_VIDEO');
  }

  async function save(file, docType) {
    setBusy(true);
    const supabase = createClient();
    const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const up = await supabase.storage.from('verification-docs').upload(path, file);
    if (up.error) { setBusy(false); return toast.error('Upload failed.'); }
    const { error } = await supabase.from('verification_documents').insert({ teacher_id: userId, doc_type: docType, storage_path: path, status: 'PENDING' });
    setBusy(false);
    if (error) return toast.error('Could not record the document.');
    toast.success('Document uploaded.'); router.refresh();
  }

  async function submit() {
    // Say exactly what is missing instead of a silent, greyed-out button.
    const missing = [!hasId && 'your ID or passport', !hasCert && 'a certificate', !hasVideo && 'your intro video'].filter(Boolean);
    if (missing.length) return toast.error(`Please add ${missing.join(', ')} first.`);
    setBusy(true);
    const { error } = await createClient().rpc('submit_verification');
    setBusy(false);
    if (error) return toast.error(friendlyError(error));
    setDone(true);
    toast.success('Submitted for review! We will e-mail you the result.', { duration: 6000 });
    router.refresh();
  }

  return (
    <section className="card p-6">
      <div className="flex items-start gap-3">
        {status === 'VERIFIED' ? <HiCheckBadge className="text-teal-500" size={30} /> : <HiShieldCheck className="text-navy-700" size={30} />}
        <div><h2 className="text-lg font-bold">Verification: {status.replace('_', ' ')}</h2><p className="text-sm text-ink-600">{STATUS_COPY[status]}</p></div>
      </div>
      {!locked && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className={`btn-teal h-11 cursor-pointer px-5 text-xs ${busy ? 'opacity-50' : ''}`}>{hasVideo ? 'Replace intro video' : 'Add intro video'}<input type="file" accept="video/*" capture="user" className="hidden" onChange={uploadVideo} disabled={busy} /></label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-11 rounded-md border border-ink-200 bg-white px-3 text-sm">{TYPES.filter(([v]) => v !== 'INTRO_VIDEO').map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <label className={`btn-ghost h-11 cursor-pointer px-5 text-xs ${busy ? 'opacity-50' : ''}`}>Upload document<input type="file" accept="image/*,application/pdf" className="hidden" onChange={upload} disabled={busy} /></label>
          <button type="button" onClick={submit} disabled={busy} className="btn-teal h-11 px-6 text-xs disabled:opacity-50">{busy ? 'Please wait…' : 'Submit for review'}</button>
        </div>
      )}
      {!locked && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold">
          {[['ID or passport', hasId], ['Certificate', hasCert], ['Intro video', hasVideo]].map(([l, ok]) => (
            <li key={l} className={ok ? 'text-success' : 'text-ink-400'}>{ok ? '✓' : '○'} {l}</li>
          ))}
        </ul>
      )}
      {(done || status === 'PENDING') && (
        <div className="mt-4 rounded-lg border border-teal-200 bg-teal-100/60 p-4 text-sm">
          <p className="font-bold text-teal-600">✓ Submitted for review</p>
          <p className="mt-1 text-ink-600">Thank you! Our team will review your documents and video. We may ask you a question here. You will get an e-mail as soon as there is a result.</p>
        </div>
      )}
      {!locked && !hasVideo && (
        <p className="mt-4 rounded-md bg-sky-50 p-3 text-xs text-ink-600"><b>Intro video (required):</b> record about 1 minute. Say who you are, what you teach, your experience and how you teach. On a phone, the button opens your camera. Keep it under 50 MB.</p>
      )}
      <QA questions={questions} />
      {docs.length > 0 && (
        <ul className="mt-5 space-y-2 text-sm">
          {docs.map((d) => <li key={d.id} className="flex justify-between rounded-md bg-sky-50 px-4 py-2.5"><span>{TYPES.find(([v]) => v === d.doc_type)?.[1]}</span><span className="font-semibold">{d.status.replace('_', ' ')}{d.review_note ? ` — ${d.review_note}` : ''}</span></li>)}
        </ul>
      )}
      <p className="mt-4 text-xs text-ink-400">Documents are stored privately and only visible to you and our review team.</p>
    </section>
  );
}

function QA({ questions }) {
  const router = useRouter();
  const [text, setText] = useState({});
  const [busy, setBusy] = useState('');
  if (!questions.length) return null;
  async function send(id) {
    setBusy(id);
    const { error } = await createClient().rpc('answer_verification_question', { p_id: id, p_answer: text[id] || '' });
    setBusy('');
    if (error) return toast.error(friendlyError(error));
    toast.success('Answer sent.'); router.refresh();
  }
  const open = questions.filter((q) => !q.answered_at).length;
  return (
    <div className="mt-5 space-y-3">
      <h3 className="font-bold">Questions from our team {open > 0 && <span className="ml-2 rounded-full bg-brandyellow-400 px-2 py-0.5 text-xs">{open} to answer</span>}</h3>
      {questions.map((q) => (
        <div key={q.id} className="rounded-lg border border-ink-200 bg-white/70 p-4 text-sm">
          <p className="font-semibold">{q.question}</p>
          {q.answered_at ? <p className="mt-2 rounded-md bg-teal-100/60 p-3 text-ink-600"><b>Your answer:</b> {q.answer}</p> : (
            <div className="mt-3 space-y-2">
              <textarea rows={3} maxLength={3000} value={text[q.id] || ''} onChange={(e) => setText({ ...text, [q.id]: e.target.value })} placeholder="Write your answer…" className="w-full rounded-md border border-ink-200 p-3 text-sm outline-none focus:border-teal-500" />
              <button type="button" disabled={busy === q.id || !(text[q.id] || '').trim()} onClick={() => send(q.id)} className="btn-teal h-10 px-5 text-xs disabled:opacity-50">{busy === q.id ? 'Sending…' : 'Send answer'}</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
