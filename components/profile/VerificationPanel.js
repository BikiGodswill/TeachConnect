'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { friendlyError } from '@/lib/errors';
import { HiCheckBadge, HiShieldCheck } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';

const TYPES = [['INTRO_VIDEO', 'Introduction video'], ['NATIONAL_ID', 'National ID'], ['PASSPORT', 'Passport'], ['ACADEMIC_CERT', 'Academic certificate'], ['PROFESSIONAL_CERT', 'Professional certificate'], ['OTHER', 'Other']];
const STATUS_COPY = {
  NOT_SUBMITTED: 'Upload an ID and at least one certificate, then submit for review. An intro video (up to 10 minutes) is optional but helps students trust you.',
  PENDING: 'Submitted. Our team will start reviewing soon.',
  UNDER_REVIEW: 'Our team is reviewing your documents.',
  VERIFIED: 'You are verified. Students see your badge.',
  REJECTED: 'Your documents were not accepted. Upload new ones and resubmit.',
};
const MAX = 8 * 1024 * 1024;
const MAX_VIDEO = 300 * 1024 * 1024;
const MAX_VIDEO_SECONDS = 10 * 60;
const VIDEO_MIME = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', '3gp': 'video/3gpp', '3gpp': 'video/3gpp', mkv: 'video/x-matroska', mpeg: 'video/mpeg', mpg: 'video/mpeg' };
// Some phones give an empty or odd file type; fall back to the file extension.
const videoType = (f) => (/^video\//.test(f.type) ? f.type : VIDEO_MIME[(f.name.split('.').pop() || '').toLowerCase()] || '');

// Reads the length of a video in the browser. Resolves null if the browser cannot read it (the size limit still protects us).
function videoSeconds(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    const done = (n) => { URL.revokeObjectURL(url); resolve(n); };
    const t = setTimeout(() => done(null), 8000);
    v.preload = 'metadata';
    v.onloadedmetadata = () => { clearTimeout(t); done(Number.isFinite(v.duration) ? v.duration : null); };
    v.onerror = () => { clearTimeout(t); done(null); };
    v.src = url;
  });
}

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
    if (!videoType(file)) return toast.error('Please choose a video file (MP4 or MOV works best).');
    if (file.size > MAX_VIDEO) return toast.error('The video is too large (max 300 MB). Record in 720p / standard quality, or make it shorter.');
    const secs = await videoSeconds(file);
    if (secs && secs > MAX_VIDEO_SECONDS + 5) return toast.error(`Your video is ${Math.ceil(secs / 60)} minutes long. The maximum is 10 minutes.`);
    return save(file, 'INTRO_VIDEO');
  }

  async function save(file, docType) {
    setBusy(true);
    const supabase = createClient();
    const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const big = file.size > 10 * 1024 * 1024;
    const wait = big ? toast.loading('Uploading your video. This can take a few minutes. Please keep this page open…') : null;
    const up = await supabase.storage.from('verification-docs').upload(path, file, { contentType: docType === 'INTRO_VIDEO' ? videoType(file) || file.type : file.type });
    if (wait) toast.dismiss(wait);
    if (up.error) { setBusy(false); return toast.error(/size|large|exceed/i.test(up.error.message || '') ? 'The file is too large for our server. Make the video shorter or lower the quality.' : 'Upload failed. Check your internet connection and try again.'); }
    const { error } = await supabase.from('verification_documents').insert({ teacher_id: userId, doc_type: docType, storage_path: path, status: 'PENDING' });
    setBusy(false);
    if (error) return toast.error('Could not record the document.');
    toast.success('Document uploaded.'); router.refresh();
  }

  async function submit() {
    // Say exactly what is missing instead of a silent, greyed-out button.
    const missing = [!hasId && 'your ID or passport', !hasCert && 'a certificate'].filter(Boolean);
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
          <label className={`btn-teal h-11 cursor-pointer px-5 text-xs ${busy ? 'opacity-50' : ''}`}>{hasVideo ? 'Replace video (from phone)' : 'Upload video from phone'}<input type="file" accept="video/*,.mp4,.mov,.m4v,.webm,.3gp" className="hidden" onChange={uploadVideo} disabled={busy} /></label>
          <label className={`btn-ghost h-11 cursor-pointer px-5 text-xs ${busy ? 'opacity-50' : ''}`}>Record now<input type="file" accept="video/*" capture="user" className="hidden" onChange={uploadVideo} disabled={busy} /></label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-11 rounded-md border border-ink-200 bg-white px-3 text-sm">{TYPES.filter(([v]) => v !== 'INTRO_VIDEO').map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <label className={`btn-ghost h-11 cursor-pointer px-5 text-xs ${busy ? 'opacity-50' : ''}`}>Upload document<input type="file" accept="image/*,application/pdf" className="hidden" onChange={upload} disabled={busy} /></label>
          <button type="button" onClick={submit} disabled={busy} className="btn-teal h-11 px-6 text-xs disabled:opacity-50">{busy ? 'Please wait…' : 'Submit for review'}</button>
        </div>
      )}
      {!locked && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold">
          {[['ID or passport', hasId], ['Certificate', hasCert], ['Intro video (optional)', hasVideo]].map(([l, ok]) => (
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
        <p className="mt-4 rounded-md bg-sky-50 p-3 text-xs text-ink-600"><b>Intro video (optional, up to 10 minutes):</b> say who you are, what you teach, your experience and how you teach. You can even teach a short example lesson. You can pick a video already saved on your phone, or record one now. Tip: record in standard (720p) quality and use Wi-Fi to upload. Maximum 300 MB.</p>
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
  const [files, setFiles] = useState({});
  const [busy, setBusy] = useState('');
  if (!questions.length) return null;
  function pick(id, e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) return toast.error('Please choose a PDF file.');
    if (f.size > MAX) return toast.error('The PDF must be under 8 MB.');
    setFiles({ ...files, [id]: f });
  }
  async function send(id) {
    setBusy(id);
    const supabase = createClient();
    const f = files[id];
    let path = null;
    if (f) {
      const { data: { user } } = await supabase.auth.getUser();
      path = `${user.id}/answers/${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`;
      const up = await supabase.storage.from('verification-docs').upload(path, f, { contentType: 'application/pdf' });
      if (up.error) { setBusy(''); return toast.error('Could not upload the PDF. Try again.'); }
    }
    const { error } = await supabase.rpc('answer_verification_question', { p_id: id, p_answer: (text[id] || '').trim() || null, p_file_path: path, p_file_name: f?.name || null });
    setBusy('');
    if (error) return toast.error(friendlyError(error));
    toast.success('Answer sent.'); router.refresh();
  }
  const open = questions.filter((q) => !q.answered_at).length;
  const link = (id, kind, name, label) => (
    <a href={`/api/verification/file?q=${id}&kind=${kind}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-teal-600 hover:underline">📄 {label}{name ? ` · ${name}` : ''}</a>
  );
  return (
    <div className="mt-5 space-y-3">
      <h3 className="font-bold">Questions from our team {open > 0 && <span className="ml-2 rounded-full bg-brandyellow-400 px-2 py-0.5 text-xs">{open} to answer</span>}</h3>
      {questions.map((q) => (
        <div key={q.id} className="rounded-lg border border-ink-200 bg-white/70 p-4 text-sm">
          <p className="font-semibold">{q.question || 'Please read the attached PDF and answer.'}</p>
          {q.question_file && <div>{link(q.id, 'question', q.question_file_name, 'Open the question (PDF)')}</div>}
          {q.answered_at ? (
            <div className="mt-2 rounded-md bg-teal-100/60 p-3 text-ink-600">
              {q.answer && <p><b>Your answer:</b> {q.answer}</p>}
              {q.answer_file && <div>{link(q.id, 'answer', q.answer_file_name, 'Your answer (PDF)')}</div>}
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <textarea rows={3} maxLength={3000} value={text[q.id] || ''} onChange={(e) => setText({ ...text, [q.id]: e.target.value })} placeholder="Write your answer, or attach a PDF below…" className="w-full rounded-md border border-ink-200 p-3 text-sm outline-none focus:border-teal-500" />
              <div className="flex flex-wrap items-center gap-3">
                <label className="btn-ghost inline-flex h-10 cursor-pointer items-center px-4 text-xs">Attach answer as PDF<input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => pick(q.id, e)} disabled={busy === q.id} /></label>
                {files[q.id] && <span className="text-xs font-semibold">{files[q.id].name} <button type="button" onClick={() => setFiles({ ...files, [q.id]: null })} className="ml-1 text-danger">remove</button></span>}
              </div>
              <button type="button" disabled={busy === q.id || (!(text[q.id] || '').trim() && !files[q.id])} onClick={() => send(q.id)} className="btn-teal h-10 px-5 text-xs disabled:opacity-50">{busy === q.id ? 'Sending…' : 'Send answer'}</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
