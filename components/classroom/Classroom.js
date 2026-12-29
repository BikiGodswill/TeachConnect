'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HiMicrophone, HiVideoCamera, HiComputerDesktop, HiPencilSquare, HiChatBubbleLeftRight, HiPhoneXMark, HiPaperAirplane } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';
import Whiteboard from '@/components/classroom/Whiteboard';

// One-to-one video classroom: camera and microphone (WebRTC, direct between the two people), screen sharing, a shared
// whiteboard and a text chat. The Supabase Realtime channel carries only the small set-up messages, chat and drawing;
// the video itself never goes through our server. The channel name is the secret room code only the two lesson parties receive.
const STUN_ONLY = [{ urls: ['stun:stun.l.google.com:19302'] }];

function Video({ stream, muted = false, mirror = false, className = '', contain = false }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current && ref.current.srcObject !== stream) ref.current.srcObject = stream || null; }, [stream]);
  return <video ref={ref} autoPlay playsInline muted={muted} className={`${className} ${mirror ? '[transform:scaleX(-1)]' : ''} ${contain ? 'object-contain' : 'object-cover'}`} />;
}

function CtrlBtn({ onClick, on = true, danger = false, label, children, dot = false }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={on}
      className={`relative flex min-w-[56px] flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${danger ? 'bg-danger text-white hover:opacity-90' : on ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-white text-navy-900'}`}>
      {children}<span>{label}</span>
      {dot && <span className="absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full bg-brandyellow-500" />}
    </button>
  );
}

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function Classroom({ room, me, peerName, subject, minutes, back, isTeacher }) {
  const router = useRouter();
  const polite = !isTeacher;                       // the student's side yields if both send an offer at once
  const [stage, setStage] = useState('lobby');     // lobby -> room
  const [local, setLocal] = useState(null);
  const [mediaNote, setMediaNote] = useState('');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [remote, setRemote] = useState(null);
  const [peerHere, setPeerHere] = useState(false);
  const [conn, setConn] = useState('new');
  const [view, setView] = useState('video');
  const [chatOpen, setChatOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [unread, setUnread] = useState(false);
  const [text, setText] = useState('');
  const [sharing, setSharing] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const localRef = useRef(null), shareRef = useRef(null), pcRef = useRef(null), chanRef = useRef(null), wbRef = useRef(null);
  const making = useRef(false), ignore = useRef(false), pendingIce = useRef([]), peerSid = useRef(null), iceRef = useRef(STUN_ONLY);
  const sid = useRef(Math.random().toString(36).slice(2)), startedAt = useRef(null), chatOpenRef = useRef(false), chatEnd = useRef(null);

  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia && !/Android|iPhone|iPad/i.test(navigator.userAgent)); }, []);
  useEffect(() => { chatOpenRef.current = chatOpen; if (chatOpen) setUnread(false); }, [chatOpen]);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'end' }); }, [msgs, chatOpen]);

  // ---- 1. camera and microphone check (lobby) ----
  useEffect(() => {
    let stopped = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setMediaNote('This browser cannot use the camera. Try Chrome, Edge, Firefox or Safari.'); return; }
      let s = null;
      try { s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch {
        try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); setCamOn(false); setMediaNote('No camera found or allowed. You can still join with your microphone.'); }
        catch { setMediaNote('Camera and microphone are blocked. Allow them in your browser settings (tap the lock icon next to the address), then reload. You can still join to chat and use the whiteboard.'); }
      }
      if (stopped) { s?.getTracks().forEach((t) => t.stop()); return; }
      localRef.current = s; setLocal(s);
    })();
    return () => { stopped = true; };
  }, []);

  const send = useCallback((event, payload) => { chanRef.current?.send({ type: 'broadcast', event, payload }); }, []);
  const sendWb = useCallback((m) => send('wb', m), [send]);

  // ---- 2. the connection between the two people (WebRTC "perfect negotiation") ----
  const negotiate = useCallback(async () => {
    const pc = pcRef.current;
    if (!pc || making.current || pc.signalingState !== 'stable') return;
    try { making.current = true; await pc.setLocalDescription(); send('signal', { description: pc.localDescription }); }
    catch (e) { console.warn('offer failed', e); } finally { making.current = false; }
  }, [send]);

  const startPc = useCallback(() => {
    const old = pcRef.current;
    if (old) { old.onicecandidate = old.ontrack = old.onnegotiationneeded = old.onconnectionstatechange = null; old.close(); }
    const pc = new RTCPeerConnection({ iceServers: iceRef.current });
    pcRef.current = pc; making.current = false; ignore.current = false; pendingIce.current = [];
    pc.onicecandidate = (e) => { if (e.candidate) send('signal', { candidate: e.candidate }); };
    pc.ontrack = (e) => setRemote(e.streams[0] || new MediaStream([e.track]));
    pc.onnegotiationneeded = negotiate;
    pc.onconnectionstatechange = () => {
      setConn(pc.connectionState);
      if (pc.connectionState === 'connected' && !startedAt.current) startedAt.current = Date.now();
      if (pc.connectionState === 'failed') { try { pc.restartIce(); if (!polite) negotiate(); } catch { /* ignore */ } }
    };
    const l = localRef.current;
    if (l) l.getTracks().forEach((t) => pc.addTrack(t, l));
  }, [negotiate, polite, send]);

  const onSignal = useCallback(async ({ description, candidate }) => {
    const pc = pcRef.current; if (!pc) return;
    try {
      if (description) {
        const collision = description.type === 'offer' && (making.current || pc.signalingState !== 'stable');
        ignore.current = !polite && collision;
        if (ignore.current) return;
        await pc.setRemoteDescription(description);
        for (const c of pendingIce.current.splice(0)) await pc.addIceCandidate(c).catch(() => {});
        if (description.type === 'offer') { await pc.setLocalDescription(); send('signal', { description: pc.localDescription }); }
      } else if (candidate) {
        if (!pc.remoteDescription) { pendingIce.current.push(candidate); return; }
        try { await pc.addIceCandidate(candidate); } catch (e) { if (!ignore.current) console.warn('ice', e); }
      }
    } catch (e) { console.warn('signal', e); }
  }, [polite, send]);

  const join = async () => {
    try { const r = await fetch('/api/classroom/ice', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j.iceServers?.length) iceRef.current = j.iceServers; } } catch { /* STUN only */ }
    const supabase = createClient();
    const ch = supabase.channel(`classroom:${room}`, { config: { broadcast: { self: false }, presence: { key: me.id } } });
    chanRef.current = ch;
    ch.on('broadcast', { event: 'signal' }, ({ payload }) => onSignal(payload))
      .on('broadcast', { event: 'wb' }, ({ payload }) => wbRef.current?.receive(payload))
      .on('broadcast', { event: 'chat' }, ({ payload }) => {
        setMsgs((m) => [...m, { id: payload.id, mine: false, text: payload.text, at: payload.at }]);
        if (!chatOpenRef.current) setUnread(true);
      })
      .on('presence', { event: 'sync' }, () => {
        const others = Object.entries(ch.presenceState()).filter(([k]) => k !== me.id).flatMap(([, v]) => v);
        const peer = others[0];
        setPeerHere(!!peer);
        if (peer && peerSid.current !== peer.sid) {
          const rejoined = peerSid.current !== null;
          peerSid.current = peer.sid;
          // The teacher's side starts a fresh connection and makes the offer, so the offer and its network details reach the
          // other person even if they joined later. The student's side only restarts when the teacher came back.
          if (!polite) { startPc(); negotiate(); } else if (rejoined) startPc();
          if (rejoined) startedAt.current = null;
          const strokes = wbRef.current?.snapshot() || [];
          if (strokes.length) send('wb', { t: 'full', strokes });
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') await ch.track({ sid: sid.current, name: me.name });
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setConn('error');
      });
    startPc();
    setStage('room');
  };

  // ---- 3. controls ----
  const toggleMic = () => { const t = localRef.current?.getAudioTracks()[0]; if (t) { t.enabled = !t.enabled; setMicOn(t.enabled); } else setMicOn((v) => !v); };
  const toggleCam = () => { const t = localRef.current?.getVideoTracks()[0]; if (t) { t.enabled = !t.enabled; setCamOn(t.enabled); } else setCamOn((v) => !v); };

  const stopShare = useCallback(async () => {
    shareRef.current?.getTracks().forEach((t) => t.stop()); shareRef.current = null; setSharing(false);
    const sender = pcRef.current?.getSenders().find((x) => x.track && x.track.kind === 'video');
    if (sender) { try { await sender.replaceTrack(localRef.current?.getVideoTracks()[0] || null); } catch { /* ignore */ } }
  }, []);
  const toggleShare = async () => {
    if (sharing) { stopShare(); return; }
    try {
      const ds = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = ds.getVideoTracks()[0]; shareRef.current = ds;
      const pc = pcRef.current; const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
      if (sender) await sender.replaceTrack(track); else pc.addTrack(track, ds);
      track.onended = () => { stopShare(); };
      setSharing(true);
    } catch { /* cancelled */ }
  };

  const sendChat = (e) => {
    e.preventDefault();
    const t = text.trim().slice(0, 1000); if (!t) return;
    const m = { id: `${sid.current}-${Date.now()}`, text: t, at: Date.now() };
    send('chat', m); setMsgs((x) => [...x, { ...m, mine: true }]); setText('');
  };

  const leave = useCallback(() => {
    shareRef.current?.getTracks().forEach((t) => t.stop());
    localRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close(); pcRef.current = null;
    if (chanRef.current) { chanRef.current.untrack?.(); chanRef.current.unsubscribe(); chanRef.current = null; }
    router.push(back);
  }, [back, router]);

  useEffect(() => () => {
    shareRef.current?.getTracks().forEach((t) => t.stop());
    localRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    if (chanRef.current) chanRef.current.unsubscribe();
  }, []);

  // lesson clock
  useEffect(() => {
    if (stage !== 'room') return;
    const i = setInterval(() => setElapsed(startedAt.current ? Math.floor((Date.now() - startedAt.current) / 1000) : 0), 1000);
    return () => clearInterval(i);
  }, [stage]);

  const initials = (peerName || '?').trim().charAt(0).toUpperCase();

  // ---------------- lobby ----------------
  if (stage === 'lobby') {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-navy-900 p-4 text-white">
        <div className="w-full max-w-3xl overflow-hidden rounded-xl bg-navy-800 shadow-float md:grid md:grid-cols-2">
          <div className="relative aspect-video bg-black md:aspect-auto">
            {local && local.getVideoTracks().length > 0 && camOn
              ? <Video stream={local} muted mirror className="h-full w-full" />
              : <div className="grid h-full min-h-[200px] place-items-center text-sm text-white/70">Camera is off</div>}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              <button type="button" onClick={toggleMic} className={`rounded-full px-4 py-2 text-xs font-bold ${micOn ? 'bg-white/20' : 'bg-white text-navy-900'}`}>{micOn ? 'Mic on' : 'Mic off'}</button>
              <button type="button" onClick={toggleCam} className={`rounded-full px-4 py-2 text-xs font-bold ${camOn ? 'bg-white/20' : 'bg-white text-navy-900'}`}>{camOn ? 'Camera on' : 'Camera off'}</button>
            </div>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-teal-500">{subject} lesson</p>
            <h1 className="mt-1 text-2xl font-extrabold">Ready to join?</h1>
            <p className="mt-2 text-sm text-white/70">You will be in the classroom with <b>{peerName}</b>. Check that you can see yourself and your microphone is on.</p>
            {mediaNote && <p className="mt-3 rounded-lg bg-brandyellow-500/15 p-3 text-xs text-brandyellow-400">{mediaNote}</p>}
            <button type="button" onClick={join} className="btn-teal mt-6 w-full">Join lesson</button>
            <p className="mt-3 text-center text-xs text-white/50">Problems? <a href="?backup=1" className="underline">Use the backup classroom</a> · <button type="button" onClick={() => router.push(back)} className="underline">Back</button></p>
          </div>
        </div>
      </main>
    );
  }

  // ---------------- classroom ----------------
  const status = conn === 'connected' ? { t: 'Connected', c: 'bg-success' } : peerHere ? { t: 'Connecting…', c: 'bg-warning' } : { t: 'Waiting', c: 'bg-white/30' };
  const reconnecting = conn === 'disconnected' || conn === 'failed';
  return (
    <main className="flex h-[100dvh] flex-col bg-navy-900 text-white">
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{subject} with {peerName}</p><p className="text-xs text-white/60">Lesson time {fmt(elapsed)}{minutes ? ` · ${minutes} min booked` : ''}</p></div>
        <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"><span className={`h-2 w-2 rounded-full ${reconnecting ? 'bg-danger' : status.c}`} />{reconnecting ? 'Reconnecting…' : status.t}</span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row">
        <section className="relative min-h-0 flex-1">
          <div className={view === 'board' ? 'h-full' : 'hidden'}><Whiteboard ref={wbRef} send={sendWb} mine={sid.current} /></div>
          <div className={view === 'video' ? 'relative h-full overflow-hidden rounded-xl bg-black' : 'hidden'}>
            {remote && peerHere ? (view === 'video' && <Video stream={remote} contain className="h-full w-full" />) : (
              <div className="grid h-full place-items-center text-center">
                <div><div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-teal-600 text-4xl font-extrabold">{initials}</div>
                  <p className="mt-4 text-lg font-bold">{peerHere ? `Connecting to ${peerName}…` : `Waiting for ${peerName} to join`}</p>
                  <p className="mt-1 text-sm text-white/60">{peerHere ? 'This can take a few seconds.' : 'They will appear here as soon as they join.'}</p></div>
              </div>)}
            {reconnecting && <div className="absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-danger px-4 py-1.5 text-xs font-bold">Connection lost. Trying to reconnect…</div>}
          </div>
        </section>

        <aside className={`flex shrink-0 gap-3 lg:w-72 lg:flex-col ${chatOpen ? 'lg:min-h-0 lg:flex-1' : ''}`}>
          {view === 'board' && (
            <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-black lg:w-full">
              {remote && peerHere && view === 'board' ? <Video stream={remote} contain className="h-full w-full" /> : <div className="grid h-full place-items-center text-xs text-white/60">{peerName}</div>}
            </div>)}
          <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-xl bg-black lg:w-full">
            {local && local.getVideoTracks().length > 0 && camOn ? <Video stream={local} muted mirror className="h-full w-full" /> : <div className="grid h-full place-items-center text-xs text-white/60">Your camera is off</div>}
            <span className="absolute bottom-1 left-2 text-[11px] font-semibold drop-shadow">You{micOn ? '' : ' (muted)'}</span>
          </div>
          {chatOpen && (
            <div className="fixed inset-x-0 bottom-20 top-14 z-30 flex flex-col bg-navy-800 p-3 lg:static lg:min-h-0 lg:flex-1 lg:rounded-xl">
              <p className="mb-2 text-sm font-bold">Chat</p>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                {msgs.length === 0 && <p className="text-xs text-white/50">Messages are only visible during this lesson.</p>}
                {msgs.map((m) => (
                  <div key={m.id} className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.mine ? 'ml-auto bg-teal-600' : 'bg-white/10'}`}>{m.text}</div>
                ))}
                <div ref={chatEnd} />
              </div>
              <form onSubmit={sendChat} className="mt-2 flex gap-2">
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Type a message" aria-label="Message" className="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                <button type="submit" aria-label="Send" className="grid h-10 w-10 place-items-center rounded-lg bg-teal-600"><HiPaperAirplane size={18} /></button>
              </form>
            </div>)}
        </aside>
      </div>

      <footer className="flex items-center justify-center gap-2 border-t border-white/10 p-2.5">
        <CtrlBtn onClick={toggleMic} on={micOn} label={micOn ? 'Mute' : 'Unmute'}><HiMicrophone size={22} /></CtrlBtn>
        <CtrlBtn onClick={toggleCam} on={camOn} label={camOn ? 'Camera' : 'Camera off'}><HiVideoCamera size={22} /></CtrlBtn>
        {canShare && <CtrlBtn onClick={toggleShare} on={!sharing} label={sharing ? 'Stop share' : 'Share screen'}><HiComputerDesktop size={22} /></CtrlBtn>}
        <CtrlBtn onClick={() => setView((v) => (v === 'video' ? 'board' : 'video'))} on={view !== 'board'} label={view === 'board' ? 'Video' : 'Whiteboard'}><HiPencilSquare size={22} /></CtrlBtn>
        <CtrlBtn onClick={() => setChatOpen((v) => !v)} on={!chatOpen} label="Chat" dot={unread}><HiChatBubbleLeftRight size={22} /></CtrlBtn>
        <CtrlBtn onClick={leave} danger label="Leave"><HiPhoneXMark size={22} /></CtrlBtn>
      </footer>
    </main>
  );
}
