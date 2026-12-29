'use client';
import { useEffect, useRef, useState } from 'react';
import { HiPaperAirplane, HiPaperClip, HiDocument } from 'react-icons/hi2';

const size = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// Lesson chat. Messages and shared files are saved, so both people (and the lesson's other participants) see them again later.
export default function ChatPanel({ msgs, meId, onSend, onFile, onOpenFile, uploading }) {
  const [text, setText] = useState('');
  const end = useRef(null), fileInput = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs]);
  const submit = (e) => { e.preventDefault(); const t = text.trim(); if (!t) return; onSend(t); setText(''); };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {msgs.length === 0 && <p className="text-xs text-white/50">Messages and files shared here are saved with this lesson. Only the people in the lesson can see them.</p>}
        {msgs.map((m) => {
          const mine = m.sender_id === meId;
          return (
            <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <p className="mb-0.5 text-[11px] text-white/50">{mine ? 'You' : m.sender_name || 'Participant'} · {time(m.created_at)}</p>
              <div className={`max-w-[88%] rounded-lg px-3 py-2 text-sm ${mine ? 'bg-teal-600' : 'bg-white/10'}`}>
                {m.file_path ? (
                  <button type="button" onClick={() => onOpenFile(m)} className="flex items-center gap-2 text-left underline-offset-2 hover:underline">
                    <HiDocument size={20} className="shrink-0" /><span className="min-w-0 break-all">{m.file_name}<span className="block text-[11px] opacity-70">{size(m.file_size || 0)} · tap to open</span></span>
                  </button>
                ) : <span className="whitespace-pre-wrap break-words">{m.body}</span>}
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <form onSubmit={submit} className="mt-2 flex items-center gap-2">
        <input ref={fileInput} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onFile(f); }} />
        <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} aria-label="Share a file" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10 disabled:opacity-50"><HiPaperClip size={18} /></button>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={uploading ? 'Uploading file…' : 'Type a message'} aria-label="Message" className="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-teal-500" />
        <button type="submit" aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-teal-600"><HiPaperAirplane size={18} /></button>
      </form>
    </div>
  );
}
