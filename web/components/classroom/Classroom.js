'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { HiMicrophone, HiVideoCamera, HiComputerDesktop, HiPencilSquare, HiChatBubbleLeftRight, HiPhoneXMark, HiHandRaised, HiFaceSmile, HiUsers, HiEllipsisHorizontal, HiStopCircle, HiVideoCameraSlash } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';
import { createRecorder, recordingSupported } from '@/lib/classroom/recorder';
import Whiteboard from '@/components/classroom/Whiteboard';
import ChatPanel from '@/components/classroom/ChatPanel';
import SettingsModal from '@/components/classroom/SettingsModal';

// Hutors classroom, in the style of a meeting app: gallery and spotlight views, camera and microphone, screen sharing,
// shared whiteboard, saved chat with file sharing, raise hand and reactions, live captions, recording (teacher), and
// teacher controls (mute everyone, end the lesson for everyone).
// Video goes directly between browsers (WebRTC, one connection per pair). Supabase Realtime carries only the set-up
// messages, drawing, reactions and chat; the channel is named after the secret room code only the lesson's people receive.
const STUN_ONLY = [{ urls: ['stun:stun.l.google.com:19302'] }];
const EMOJI = ['👍', '👏', '😀', '🎉', '❓'];
const fmt = (s) => { const h = Math.floor(s / 3600); return `${h ? `${h}:` : ''}${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

function Tile({ id, name, stream, mine, mic, cam, hand, sharing, className = '', onPin, pinned, setEl, sinkId }) {
  const ref = useRef(null);
  useEffect(() => { const v = ref.current; if (v && v.srcObject !== (stream || null)) v.srcObject = stream || null; }, [stream]);
  useEffect(() => { const v = ref.current; if (v?.setSinkId && sinkId) v.setSinkId(sinkId).catch(() => {}); }, [sinkId]);
  useEffect(() => { setEl?.(id, ref.current); return () => setEl?.(id, null); }, [id, setEl]);
  const showVideo = !!stream && stream.getVideoTracks().length > 0 && (cam || sharing);
  return (
    <div className={`group relative overflow-hidden rounded-xl bg-navy-800 ${className}`}>
      <video ref={ref} autoPlay playsInline muted={mine} className={`h-full w-full ${sharing ? 'object-contain' : 'object-cover'} ${mine && !sharing ? '[transform:scaleX(-1)]' : ''} ${showVideo ? '' : 'invisible'}`} />
      {!showVideo && (
        <div className="absolute inset-0 grid place-items-center"><div className="grid h-20 w-20 place-items-center rounded-full bg-teal-600 text-3xl font-extrabold">{(name || '?').trim().charAt(0).toUpperCase()}</div></div>
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-xs font-semibold">
        <span className="truncate">{mine ? 'You' : name}{sharing ? ' (sharing screen)' : ''}</span>
        {!mic && <span className="rounded-full bg-danger px-1.5 py-0.5 text-[10px]">muted</span>}
        {hand && <span aria-label="Hand raised">✋</span>}
        <span className="flex-1" />
        {onPin && <button type="button" onClick={() => onPin(id)} className="rounded bg-black/50 px-2 py-0.5 text-[10px] opacity-0 transition group-hover:opacity-100 focus:opacity-100">{pinned ? 'Unpin' : 'Pin'}</button>}
      </div>
    </div>
  );
}

function Btn({ onClick, on = true, danger = false, label, children, dot = false, hide = false }) {
  if (hide) return null;
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={!on}
      className={`relative flex min-w-[54px] shrink-0 flex-col items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${danger ? 'bg-danger text-white hover:opacity-90' : on ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-white text-navy-900'}`}>
      {children}<span className="whitespace-nowrap">{label}</span>
      {dot && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-brandyellow-500" />}
    </button>
  );
}

export default function Classroom({ bookingId, room, me, peerName, subject, minutes, back, isTeacher, teacherId }) {
  const router = useRouter();
  const [stage, setStage] = useState('lobby');
  const [local, setLocal] = useState(null);
  const [mediaNote, setMediaNote] = useState('');
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [hand, setHand] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [view, setView] = useState('video');
  const [panel, setPanel] = useState(null);              // null | 'chat' | 'people'
  const [msgs, setMsgs] = useState([]);
  const [unread, setUnread] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [others, setOthers] = useState([]);              // people in the room (from presence)
  const [streams, setStreams] = useState({});            // userId -> remote MediaStream
  const [conn, setConn] = useState({});                  // userId -> connection state
  const [pinned, setPinned] = useState(null);
  const [menu, setMenu] = useState(null);                // 'more' | 'react' | 'leave'
  const [settings, setSettings] = useState(false);
  const [reactions, setReactions] = useState([]);
  const [recOn, setRecOn] = useState(false);
  const [capLang, setCapLang] = useState('en-US');
  const [capOn, setCapOn] = useState(false);
  const [captions, setCaptions] = useState([]);
  const [sinkId, setSinkId] = useState('');
  const [elapsed, setElapsed] = useState(0);

  const localRef = useRef(null), shareRef = useRef(null), chanRef = useRef(null), wbRef = useRef(null), peersRef = useRef(new Map());
  const streamsRef = useRef({}), iceRef = useRef(STUN_ONLY), metaRef = useRef({}), sid = useRef(Math.random().toString(36).slice(2)), startedAt = useRef(null);
  const panelRef = useRef(null), elsRef = useRef(new Map()), recRef = useRef(null), recogRef = useRef(null), othersRef = useRef([]), supabaseRef = useRef(null);

  const supportsCaptions = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia && !/Android|iPhone|iPad/i.test(navigator.userAgent)); }, []);
  useEffect(() => { panelRef.current = panel; if (panel === 'chat') setUnread(false); }, [panel]);
  useEffect(() => { othersRef.current = others; }, [others]);
  useEffect(() => { streamsRef.current = streams; }, [streams]);
  const setEl = useCallback((id, el) => { if (el) elsRef.current.set(id, el); else elsRef.current.delete(id); }, []);

  // ---- 1. camera and microphone check (lobby) ----
  useEffect(() => {
    let stopped = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setMediaNote('This browser cannot use the camera. Try Chrome, Edge, Firefox or Safari.'); return; }
      let s = null;
      try { s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch {
        try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); setCam(false); setMediaNote('No camera found or allowed. You can still join with your microphone.'); }
        catch { setMediaNote('Camera and microphone are blocked. Allow them in your browser settings (tap the lock icon next to the address), then reload. You can still join to chat and use the whiteboard.'); setMic(false); setCam(false); }
      }
      if (stopped) { s?.getTracks().forEach((t) => t.stop()); return; }
      localRef.current = s; setLocal(s);
    })();
    return () => { stopped = true; };
  }, []);

  const send = useCallback((event, payload) => { chanRef.current?.send({ type: 'broadcast', event, payload }); }, []);
  const sendWb = useCallback((m) => send('wb', m), [send]);
  const publish = useCallback((patch) => {
    metaRef.current = { ...metaRef.current, ...patch };
    chanRef.current?.track(metaRef.current);
  }, []);

  // ---- 2. one WebRTC connection per other person ("perfect negotiation") ----
  const negotiate = useCallback(async (id) => {
    const p = peersRef.current.get(id);
    if (!p || p.making || p.pc.signalingState !== 'stable') return;
    try { p.making = true; await p.pc.setLocalDescription(); send('signal', { to: id, from: me.id, description: p.pc.localDescription }); }
    catch (e) { console.warn('offer failed', e); } finally { p.making = false; }
  }, [me.id, send]);

  const closePeer = useCallback((id) => {
    const p = peersRef.current.get(id); if (!p) return;
    p.pc.onicecandidate = p.pc.ontrack = p.pc.onnegotiationneeded = p.pc.onconnectionstatechange = null; p.pc.close();
    peersRef.current.delete(id);
    setStreams((s) => { const n = { ...s }; delete n[id]; return n; });
    setConn((s) => { const n = { ...s }; delete n[id]; return n; });
  }, []);

  const createPeer = useCallback((id, peerSid) => {
    closePeer(id);
    const pc = new RTCPeerConnection({ iceServers: iceRef.current });
    const polite = me.id > id;     // the same rule on both sides: exactly one of the two yields if both send an offer at once
    const p = { pc, polite, making: false, ignore: false, pending: [], sid: peerSid };
    peersRef.current.set(id, p);
    pc.onicecandidate = (e) => { if (e.candidate) send('signal', { to: id, from: me.id, candidate: e.candidate }); };
    pc.ontrack = (e) => setStreams((s) => ({ ...s, [id]: e.streams[0] || new MediaStream([e.track]) }));
    pc.onnegotiationneeded = () => negotiate(id);
    pc.onconnectionstatechange = () => {
      setConn((c) => ({ ...c, [id]: pc.connectionState }));
      if (pc.connectionState === 'connected' && !startedAt.current) startedAt.current = Date.now();
      if (pc.connectionState === 'failed') { try { pc.restartIce(); if (!polite) negotiate(id); } catch { /* ignore */ } }
    };
    const l = localRef.current;
    if (l) l.getTracks().forEach((t) => pc.addTrack(t, l));
    const share = shareRef.current?.getVideoTracks()[0];
    if (share) { const s = pc.getSenders().find((x) => x.track?.kind === 'video'); if (s) s.replaceTrack(share).catch(() => {}); else pc.addTrack(share, shareRef.current); }
    return p;
  }, [closePeer, me.id, negotiate, send]);

  const onSignal = useCallback(async (m) => {
    if (m.to !== me.id) return;
    let p = peersRef.current.get(m.from);
    if (!p) { const meta = Object.entries(chanRef.current?.presenceState() || {}).find(([k]) => k === m.from)?.[1]?.[0]; p = createPeer(m.from, meta?.sid); }
    const pc = p.pc;
    try {
      if (m.description) {
        const collision = m.description.type === 'offer' && (p.making || pc.signalingState !== 'stable');
        p.ignore = !p.polite && collision;
        if (p.ignore) return;
        await pc.setRemoteDescription(m.description);
        for (const c of p.pending.splice(0)) await pc.addIceCandidate(c).catch(() => {});
        if (m.description.type === 'offer') { await pc.setLocalDescription(); send('signal', { to: m.from, from: me.id, description: pc.localDescription }); }
      } else if (m.candidate) {
        if (!pc.remoteDescription) { p.pending.push(m.candidate); return; }
        try { await pc.addIceCandidate(m.candidate); } catch (e) { if (!p.ignore) console.warn('ice', e); }
      }
    } catch (e) { console.warn('signal', e); }
  }, [createPeer, me.id, send]);

  // ---- 3. leaving ----
  const cleanup = useCallback(() => {
    try { recRef.current?.stop(); } catch { /* ignore */ }
    try { recogRef.current?.stop(); } catch { /* ignore */ }
    shareRef.current?.getTracks().forEach((t) => t.stop());
    localRef.current?.getTracks().forEach((t) => t.stop());
    [...peersRef.current.keys()].forEach(closePeer);
    if (chanRef.current) { chanRef.current.untrack?.(); chanRef.current.unsubscribe(); chanRef.current = null; }
  }, [closePeer]);
  const leave = useCallback(() => { cleanup(); router.push(back); }, [back, cleanup, router]);
  useEffect(() => () => { cleanup(); }, [cleanup]);

  // ---- 4. joining ----
  const join = async () => {
    try { const r = await fetch('/api/classroom/ice', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j.iceServers?.length) iceRef.current = j.iceServers; } } catch { /* STUN only */ }
    const supabase = createClient(); supabaseRef.current = supabase;
    const ch = supabase.channel(`classroom:${room}`, { config: { broadcast: { self: false }, presence: { key: me.id } } });
    chanRef.current = ch;
    metaRef.current = { sid: sid.current, name: me.name, role: isTeacher ? 'TEACHER' : 'STUDENT', mic, cam, hand: false, sharing: false, rec: false };
    ch.on('broadcast', { event: 'signal' }, ({ payload }) => onSignal(payload))
      .on('broadcast', { event: 'wb' }, ({ payload }) => wbRef.current?.receive(payload))
      .on('broadcast', { event: 'chat' }, ({ payload }) => {
        setMsgs((m) => (m.some((x) => x.id === payload.id) ? m : [...m, payload]));
        if (panelRef.current !== 'chat') setUnread(true);
      })
      .on('broadcast', { event: 'react' }, ({ payload }) => {
        const id = `${Date.now()}${Math.random()}`; setReactions((r) => [...r, { id, ...payload }]);
        setTimeout(() => setReactions((r) => r.filter((x) => x.id !== id)), 3500);
      })
      .on('broadcast', { event: 'caption' }, ({ payload }) => {
        const id = `${Date.now()}${Math.random()}`; setCaptions((c) => [...c.slice(-1), { id, ...payload }]);
        setTimeout(() => setCaptions((c) => c.filter((x) => x.id !== id)), 6000);
      })
      .on('broadcast', { event: 'host' }, ({ payload }) => {
        if (payload.from !== teacherId) return;           // only the teacher can use these
        if (payload.cmd === 'mute') { const t = localRef.current?.getAudioTracks()[0]; if (t) { t.enabled = false; setMic(false); publish({ mic: false }); } toast('The teacher muted everyone. Tap the microphone to speak.'); }
        if (payload.cmd === 'end') { toast('The teacher ended the lesson.'); setTimeout(() => leave(), 1200); }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = ch.presenceState();
        const list = Object.entries(state).filter(([k]) => k !== me.id).map(([k, v]) => ({ id: k, ...v[0] }));
        setOthers(list);
        const ids = new Set(list.map((x) => x.id));
        for (const id of [...peersRef.current.keys()]) if (!ids.has(id)) { closePeer(id); if (!peersRef.current.size) startedAt.current = null; }
        for (const o of list) {
          const p = peersRef.current.get(o.id);
          if (!p || (o.sid && p.sid && p.sid !== o.sid)) {
            // The side whose id sorts first makes the first offer on a brand-new connection, so it always reaches the other person.
            const np = createPeer(o.id, o.sid);
            if (!np.polite) negotiate(o.id);
            const strokes = wbRef.current?.snapshot() || [];
            if (strokes.length) send('wb', { t: 'full', strokes });
          }
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') await ch.track(metaRef.current);
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') toast.error('Could not reach the classroom service. Check your internet and reload.');
      });
    setStage('room');
    // saved chat from earlier in this lesson
    supabase.from('lesson_messages').select('*').eq('booking_id', bookingId).order('created_at').limit(500).then(({ data }) => { if (data) setMsgs((m) => { const ids = new Set(m.map((x) => x.id)); return [...data.filter((x) => !ids.has(x.id)), ...m]; }); });
  };

  // ---- 5. controls ----
  const toggleMic = () => { const t = localRef.current?.getAudioTracks()[0]; const v = t ? !t.enabled : !mic; if (t) t.enabled = v; setMic(v); publish({ mic: v }); };
  const toggleCam = () => { const t = localRef.current?.getVideoTracks()[0]; const v = t ? !t.enabled : !cam; if (t) t.enabled = v; setCam(v); publish({ cam: v }); };
  const toggleHand = () => { const v = !hand; setHand(v); publish({ hand: v }); };
  const react = (emoji) => { setMenu(null); send('react', { emoji, name: me.name }); const id = `${Date.now()}`; setReactions((r) => [...r, { id, emoji, name: 'You' }]); setTimeout(() => setReactions((r) => r.filter((x) => x.id !== id)), 3500); };

  const eachVideoSender = (fn) => peersRef.current.forEach((p) => { const s = p.pc.getSenders().find((x) => x.track && x.track.kind === 'video'); fn(p, s); });
  const stopShare = useCallback(async () => {
    const ds = shareRef.current; ds?.getTracks().forEach((t) => t.stop()); shareRef.current = null; setSharing(false); publish({ sharing: false });
    const cam0 = localRef.current?.getVideoTracks()[0] || null;
    eachVideoSender((_, s) => { if (s) s.replaceTrack(cam0).catch(() => {}); });
  }, [publish]);
  const toggleShare = async () => {
    if (sharing) { stopShare(); return; }
    try {
      const ds = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const track = ds.getVideoTracks()[0]; shareRef.current = ds;
      peersRef.current.forEach((p) => { const s = p.pc.getSenders().find((x) => x.track && x.track.kind === 'video'); if (s) s.replaceTrack(track).catch(() => {}); else p.pc.addTrack(track, ds); });
      track.onended = () => { stopShare(); };
      setSharing(true); publish({ sharing: true }); setPinned(null);
    } catch { /* cancelled */ }
  };

  const switchDevice = async (kind, deviceId) => {
    try {
      const s = await navigator.mediaDevices.getUserMedia(kind === 'audio' ? { audio: { deviceId: { exact: deviceId } } } : { video: { deviceId: { exact: deviceId } } });
      const nt = kind === 'audio' ? s.getAudioTracks()[0] : s.getVideoTracks()[0];
      const l = localRef.current || new MediaStream(); localRef.current = l;
      const old = kind === 'audio' ? l.getAudioTracks()[0] : l.getVideoTracks()[0];
      if (old) { l.removeTrack(old); old.stop(); }
      l.addTrack(nt);
      peersRef.current.forEach((p) => { const sender = p.pc.getSenders().find((x) => x.track && x.track.kind === kind); if (sender) { if (!(kind === 'video' && shareRef.current)) sender.replaceTrack(nt).catch(() => {}); } else p.pc.addTrack(nt, l); });
      setLocal(new MediaStream(l.getTracks()));
      if (kind === 'audio') { nt.enabled = mic; } else { nt.enabled = cam; }
    } catch { toast.error('Could not switch that device.'); }
  };

  // chat and files
  const sendChat = async (body) => {
    const row = { booking_id: bookingId, sender_id: me.id, sender_name: me.name, body };
    const { data, error } = await supabaseRef.current.from('lesson_messages').insert(row).select().single();
    if (error) { toast.error('Message not sent. Check your connection.'); return; }
    setMsgs((m) => [...m, data]); send('chat', data);
  };
  const sendFile = async (file) => {
    if (file.size > 25 * 1024 * 1024) { toast.error('Files can be up to 25 MB.'); return; }
    setUploading(true);
    const safe = file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 80);
    const path = `${bookingId}/${Date.now()}-${safe}`;
    const up = await supabaseRef.current.storage.from('lesson-files').upload(path, file, { contentType: file.type || undefined });
    if (up.error) { setUploading(false); toast.error('Could not upload that file.'); return; }
    const { data, error } = await supabaseRef.current.from('lesson_messages').insert({ booking_id: bookingId, sender_id: me.id, sender_name: me.name, body: '', file_path: path, file_name: file.name.slice(0, 120), file_size: file.size }).select().single();
    setUploading(false);
    if (error) { toast.error('File uploaded but could not be shared.'); return; }
    setMsgs((m) => [...m, data]); send('chat', data);
  };
  const openFile = async (m) => {
    const { data, error } = await supabaseRef.current.storage.from('lesson-files').createSignedUrl(m.file_path, 3600, { download: m.file_name });
    if (error || !data?.signedUrl) { toast.error('Could not open that file.'); return; }
    window.open(data.signedUrl, '_blank', 'noopener');
  };

  // recording (teacher). Everyone sees a "recording" notice because the state is shared through presence.
  const toggleRecord = async () => {
    if (recOn) {
      const r = await recRef.current.stop(); recRef.current = null; setRecOn(false); publish({ rec: false });
      toast.success(`Recording saved to your device: ${r.name}`);
      return;
    }
    if (!recordingSupported()) { toast.error('Recording is not supported in this browser. Use Chrome, Edge or Firefox on a computer.'); return; }
    recRef.current = createRecorder({
      label: `Hutors-${subject}`,
      getTiles: () => [{ el: elsRef.current.get(me.id), name: me.name, showVideo: cam || sharing }, ...othersRef.current.map((o) => ({ el: elsRef.current.get(o.id), name: o.name, showVideo: !!(o.cam !== false || o.sharing) }))],
      getStreams: () => [localRef.current, ...Object.values(streamsRef.current)],
    });
    recRef.current.start(); setRecOn(true); publish({ rec: true });
    toast('Recording started. The other people can see that it is on.');
  };

  // live captions (browser speech recognition, where available)
  useEffect(() => {
    if (!capOn || stage !== 'room') { try { recogRef.current?.stop(); } catch { /* ignore */ } recogRef.current = null; return undefined; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return undefined;
    const r = new SR(); r.continuous = true; r.interimResults = false; r.lang = capLang; let alive = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) {
        const text = e.results[i][0].transcript.trim(); if (!text) continue;
        const id = `${Date.now()}${Math.random()}`; setCaptions((c) => [...c.slice(-1), { id, name: 'You', text }]); setTimeout(() => setCaptions((c) => c.filter((x) => x.id !== id)), 6000);
        send('caption', { name: me.name, text });
      }
    };
    r.onend = () => { if (alive) { try { r.start(); } catch { /* ignore */ } } };
    try { r.start(); } catch { /* ignore */ }
    recogRef.current = r;
    return () => { alive = false; try { r.stop(); } catch { /* ignore */ } };
  }, [capOn, capLang, stage, me.name, send]);

  // lesson clock
  useEffect(() => {
    if (stage !== 'room') return undefined;
    const i = setInterval(() => setElapsed(startedAt.current ? Math.floor((Date.now() - startedAt.current) / 1000) : 0), 1000);
    return () => clearInterval(i);
  }, [stage]);

  const sharer = useMemo(() => others.find((o) => o.sharing)?.id || (sharing ? me.id : null), [others, sharing, me.id]);
  const spotlight = pinned || sharer;
  const anyConnecting = others.some((o) => conn[o.id] && conn[o.id] !== 'connected');
  const recorder = others.find((o) => o.rec);
  const count = others.length + 1;

  // ---------------- lobby ----------------
  if (stage === 'lobby') {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-navy-900 p-4 text-white">
        <div className="w-full max-w-3xl overflow-hidden rounded-xl bg-navy-800 shadow-float md:grid md:grid-cols-2">
          <div className="relative aspect-video bg-black md:aspect-auto">
            {local && local.getVideoTracks().length > 0 && cam
              ? <Tile id="lobby" name={me.name} stream={local} mine mic cam className="h-full w-full rounded-none" />
              : <div className="grid h-full min-h-[200px] place-items-center text-sm text-white/70">Camera is off</div>}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              <button type="button" onClick={() => { const t = localRef.current?.getAudioTracks()[0]; const v = t ? !t.enabled : !mic; if (t) t.enabled = v; setMic(v); }} className={`rounded-full px-4 py-2 text-xs font-bold ${mic ? 'bg-white/20' : 'bg-white text-navy-900'}`}>{mic ? 'Mic on' : 'Mic off'}</button>
              <button type="button" onClick={() => { const t = localRef.current?.getVideoTracks()[0]; const v = t ? !t.enabled : !cam; if (t) t.enabled = v; setCam(v); }} className={`rounded-full px-4 py-2 text-xs font-bold ${cam ? 'bg-white/20' : 'bg-white text-navy-900'}`}>{cam ? 'Camera on' : 'Camera off'}</button>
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
  const tiles = [{ id: me.id, name: me.name, stream: local, mine: true, mic, cam, hand, sharing }, ...others.map((o) => ({ id: o.id, name: o.name, stream: streams[o.id], mine: false, mic: o.mic !== false, cam: o.cam !== false, hand: !!o.hand, sharing: !!o.sharing }))];
  const board = view === 'board';
  const gridCols = count <= 1 ? 'grid-cols-1' : count <= 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3';
  const tilesClass = board
    ? 'flex gap-3 overflow-x-auto lg:w-64 lg:flex-col lg:overflow-y-auto lg:overflow-x-visible'
    : spotlight ? 'grid min-h-0 flex-1 gap-3 lg:grid-cols-[1fr_13rem] lg:auto-rows-min' : `grid min-h-0 flex-1 gap-3 auto-rows-fr ${gridCols}`;
  const tileClass = (id) => (board ? 'aspect-video w-40 shrink-0 lg:w-full' : spotlight ? (id === spotlight ? 'min-h-[40vh] lg:col-start-1 lg:row-span-6 lg:row-start-1 lg:min-h-0' : 'aspect-video lg:col-start-2') : 'min-h-[160px]');

  return (
    <main className="flex h-[100dvh] flex-col bg-navy-900 text-white">
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{subject} with {peerName}</p><p className="text-xs text-white/60">Lesson time {fmt(elapsed)}{minutes ? ` · ${minutes} min booked` : ''}</p></div>
        {(recOn || recorder) && <span className="flex items-center gap-1.5 rounded-full bg-danger px-3 py-1 text-xs font-bold"><span className="h-2 w-2 animate-pulse rounded-full bg-white" />Recording</span>}
        <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"><span className={`h-2 w-2 rounded-full ${others.length === 0 ? 'bg-white/30' : anyConnecting ? 'bg-warning' : 'bg-success'}`} />{others.length === 0 ? 'Waiting' : anyConnecting ? 'Connecting…' : 'Connected'}</span>
      </header>
      {recorder && !recOn && <p className="bg-danger/20 px-4 py-1.5 text-center text-xs">{recorder.name} is recording this lesson. If you do not agree, you can leave the lesson.</p>}

      <div className="relative flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row">
        <section className={board ? 'min-h-0 flex-1' : 'hidden'}><Whiteboard ref={wbRef} send={sendWb} mine={sid.current} /></section>
        <section className={`relative ${tilesClass}`}>
          {tiles.map((t) => <Tile key={t.id} {...t} className={tileClass(t.id)} setEl={setEl} sinkId={sinkId} pinned={pinned === t.id} onPin={board ? null : (id) => setPinned((p) => (p === id ? null : id))} />)}
          {others.length === 0 && !board && (
            <div className="pointer-events-none absolute inset-x-0 top-4 mx-auto w-fit max-w-[90%] rounded-full bg-black/60 px-4 py-2 text-center text-sm">Waiting for {peerName} to join…</div>)}
          {!board && captions.length > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto flex w-fit max-w-[90%] flex-col gap-1 text-center">
              {captions.map((c) => <p key={c.id} className="rounded-lg bg-black/75 px-3 py-1.5 text-sm"><b className="text-teal-500">{c.name}:</b> {c.text}</p>)}
            </div>)}
          <div className="pointer-events-none absolute bottom-3 right-3 flex flex-col items-end gap-1">
            {reactions.map((r) => <span key={r.id} className="animate-pop rounded-full bg-black/60 px-3 py-1 text-lg">{r.emoji} <span className="text-xs">{r.name}</span></span>)}
          </div>
        </section>

        {panel && (
          <aside className="fixed inset-x-0 bottom-20 top-14 z-30 flex flex-col bg-navy-800 p-3 lg:static lg:w-80 lg:shrink-0 lg:rounded-xl">
            <div className="mb-2 flex items-center justify-between"><p className="text-sm font-bold">{panel === 'chat' ? 'Chat' : `People (${count})`}</p><button type="button" onClick={() => setPanel(null)} className="rounded px-2 text-lg" aria-label="Close panel">×</button></div>
            {panel === 'chat' ? <ChatPanel msgs={msgs} meId={me.id} onSend={sendChat} onFile={sendFile} onOpenFile={openFile} uploading={uploading} /> : (
              <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                {tiles.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 rounded-lg bg-white/5 p-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-600 font-bold">{(t.name || '?').charAt(0).toUpperCase()}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">{t.mine ? `${t.name} (you)` : t.name}{t.id === teacherId ? <span className="ml-1 text-[11px] text-teal-500">teacher</span> : null}</span>
                    {t.hand && <span>✋</span>}{!t.mic && <HiMicrophone size={16} className="text-danger" aria-label="muted" />}{!t.cam && !t.sharing && <HiVideoCameraSlash size={16} className="text-white/50" aria-label="camera off" />}
                  </li>))}
              </ul>)}
          </aside>)}
      </div>

      {menu === 'react' && <div className="absolute bottom-24 left-1/2 z-40 flex -translate-x-1/2 gap-2 rounded-full bg-navy-800 p-2 shadow-float">{EMOJI.map((e) => <button key={e} type="button" onClick={() => react(e)} className="grid h-10 w-10 place-items-center rounded-full text-xl hover:bg-white/10" aria-label={`React ${e}`}>{e}</button>)}</div>}
      {menu === 'more' && (
        <div className="absolute bottom-24 left-1/2 z-40 w-64 -translate-x-1/2 space-y-1 rounded-xl bg-navy-800 p-2 text-sm shadow-float">
          <button type="button" onClick={() => { setMenu(null); setSettings(true); }} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-white/10">Devices and settings</button>
          {supportsCaptions && <button type="button" onClick={() => { setCapOn((v) => !v); setMenu(null); }} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-white/10">{capOn ? 'Turn off live captions' : 'Turn on live captions'}</button>}
          {isTeacher && <button type="button" onClick={() => { send('host', { cmd: 'mute', from: me.id }); setMenu(null); toast('Everyone was muted.'); }} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-white/10">Mute everyone</button>}
          <button type="button" onClick={() => { document.documentElement.requestFullscreen?.().catch(() => {}); setMenu(null); }} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-white/10">Full screen</button>
        </div>)}
      {menu === 'leave' && (
        <div className="absolute bottom-24 right-4 z-40 w-64 space-y-1 rounded-xl bg-navy-800 p-2 text-sm shadow-float">
          <button type="button" onClick={leave} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-white/10">Leave the lesson</button>
          {isTeacher && <button type="button" onClick={() => { send('host', { cmd: 'end', from: me.id }); setTimeout(leave, 300); }} className="block w-full rounded-lg px-3 py-2 text-left text-danger hover:bg-white/10">End the lesson for everyone</button>}
        </div>)}

      <footer className="flex items-center justify-start gap-1.5 overflow-x-auto border-t border-white/10 p-2.5 sm:justify-center">
        <Btn onClick={toggleMic} on={mic} label={mic ? 'Mute' : 'Unmute'}><HiMicrophone size={22} /></Btn>
        <Btn onClick={toggleCam} on={cam} label={cam ? 'Camera' : 'Camera off'}><HiVideoCamera size={22} /></Btn>
        <Btn hide={!canShare} onClick={toggleShare} on={!sharing} label={sharing ? 'Stop share' : 'Share'}><HiComputerDesktop size={22} /></Btn>
        <Btn onClick={toggleHand} on={!hand} label={hand ? 'Lower hand' : 'Raise hand'}><HiHandRaised size={22} /></Btn>
        <Btn onClick={() => setMenu(menu === 'react' ? null : 'react')} label="React"><HiFaceSmile size={22} /></Btn>
        <Btn hide={!isTeacher} onClick={toggleRecord} on={!recOn} label={recOn ? 'Stop rec' : 'Record'}><HiStopCircle size={22} /></Btn>
        <Btn onClick={() => setView(board ? 'video' : 'board')} on={!board} label={board ? 'Video' : 'Whiteboard'}><HiPencilSquare size={22} /></Btn>
        <Btn onClick={() => setPanel(panel === 'chat' ? null : 'chat')} on={panel !== 'chat'} label="Chat" dot={unread}><HiChatBubbleLeftRight size={22} /></Btn>
        <Btn onClick={() => setPanel(panel === 'people' ? null : 'people')} on={panel !== 'people'} label="People"><HiUsers size={22} /></Btn>
        <Btn onClick={() => setMenu(menu === 'more' ? null : 'more')} label="More"><HiEllipsisHorizontal size={22} /></Btn>
        <Btn onClick={() => (isTeacher ? setMenu(menu === 'leave' ? null : 'leave') : leave())} danger label="Leave"><HiPhoneXMark size={22} /></Btn>
      </footer>
      {settings && <SettingsModal onClose={() => setSettings(false)} onSwitch={switchDevice} onSink={setSinkId} capLang={capLang} setCapLang={setCapLang} capSupported={supportsCaptions} current={{ mic: local?.getAudioTracks()[0]?.getSettings().deviceId, cam: local?.getVideoTracks()[0]?.getSettings().deviceId }} />}
    </main>
  );
}
