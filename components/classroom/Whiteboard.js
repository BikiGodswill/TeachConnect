'use client';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import { HiArrowUturnLeft, HiTrash } from 'react-icons/hi2';

const COLORS = ['#111827', '#E5484D', '#2F7BFF', '#1FA86B', '#F59E0B'];
const RATIO = 16 / 10; // fixed so both people see the same picture

// Shared whiteboard. Strokes are stored in 0..1 coordinates so they look the same on every screen size,
// and sent to the other person through `send` (a function that broadcasts a small message).
const Whiteboard = forwardRef(function Whiteboard({ send, mine }, ref) {
  const wrap = useRef(null), canvas = useRef(null);
  const strokes = useRef([]);            // [{ id, by, color, size, erase, pts: [[x,y], ...] }]
  const current = useRef(null);          // stroke being drawn by me
  const pending = useRef([]);            // points not yet sent
  const timer = useRef(null);
  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(3);
  const [erase, setErase] = useState(false);

  const draw = useCallback(() => {
    const c = canvas.current; if (!c) return;
    const ctx = c.getContext('2d'); const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of strokes.current) {
      if (!s.pts.length) continue;
      ctx.strokeStyle = s.erase ? '#fff' : s.color; ctx.lineWidth = (s.erase ? s.size * 4 : s.size) * (w / 1000);
      ctx.beginPath(); ctx.moveTo(s.pts[0][0] * w, s.pts[0][1] * h);
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] * w + 0.1, s.pts[0][1] * h);
      for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0] * w, s.pts[i][1] * h);
      ctx.stroke();
    }
  }, []);

  // keep the canvas sharp and the right shape at any size
  useEffect(() => {
    const fit = () => {
      const el = wrap.current, c = canvas.current; if (!el || !c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let w = el.clientWidth, h = w / RATIO;
      if (h > el.clientHeight) { h = el.clientHeight; w = h * RATIO; }
      c.style.width = `${w}px`; c.style.height = `${h}px`;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      draw();
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [draw]);

  const flush = useCallback(() => {
    timer.current = null;
    const s = current.current; if (!s || !pending.current.length) return;
    send({ t: 'pts', id: s.id, color: s.color, size: s.size, erase: s.erase, pts: pending.current });
    pending.current = [];
  }, [send]);

  const pos = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
  };
  const down = (e) => {
    e.preventDefault(); canvas.current.setPointerCapture?.(e.pointerId);
    const p = pos(e);
    current.current = { id: `${mine}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, by: mine, color, size, erase, pts: [p] };
    strokes.current.push(current.current); pending.current = [p]; draw();
  };
  const move = (e) => {
    if (!current.current) return;
    const p = pos(e); current.current.pts.push(p); pending.current.push(p); draw();
    if (!timer.current) timer.current = setTimeout(flush, 50);
  };
  const up = () => { if (!current.current) return; flush(); current.current = null; };

  const clearAll = () => { strokes.current = []; draw(); send({ t: 'clear' }); };
  const undo = () => {
    for (let i = strokes.current.length - 1; i >= 0; i--) if (strokes.current[i].by === mine) { const id = strokes.current[i].id; strokes.current.splice(i, 1); draw(); send({ t: 'undo', id }); return; }
  };

  // messages from the other person
  useImperativeHandle(ref, () => ({
    receive(m) {
      if (m.t === 'pts') {
        let s = strokes.current.find((x) => x.id === m.id);
        if (!s) { s = { id: m.id, by: 'other', color: m.color, size: m.size, erase: m.erase, pts: [] }; strokes.current.push(s); }
        s.pts.push(...m.pts); draw();
      } else if (m.t === 'clear') { strokes.current = []; draw(); }
      else if (m.t === 'undo') { strokes.current = strokes.current.filter((x) => x.id !== m.id); draw(); }
      else if (m.t === 'full') {
        const have = new Set(strokes.current.map((x) => x.id));
        for (const s of m.strokes) if (!have.has(s.id)) strokes.current.push({ ...s, by: 'other' });
        draw();
      }
    },
    snapshot: () => strokes.current.map(({ id, color, size, erase, pts }) => ({ id, color, size, erase, pts })),
  }), [draw]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-navy-800 p-2 text-white">
        {COLORS.map((c) => (
          <button key={c} type="button" aria-label={`Pen colour ${c}`} onClick={() => { setColor(c); setErase(false); }}
            className={`h-7 w-7 rounded-full border-2 ${!erase && color === c ? 'border-white' : 'border-transparent'}`} style={{ background: c }} />
        ))}
        <span className="mx-1 h-5 w-px bg-white/20" />
        {[2, 4, 8].map((n) => (
          <button key={n} type="button" aria-label={`Pen size ${n}`} onClick={() => setSize(n)} className={`grid h-7 w-7 place-items-center rounded-md ${size === n ? 'bg-white/25' : ''}`}>
            <span className="rounded-full bg-white" style={{ width: n + 2, height: n + 2 }} />
          </button>
        ))}
        <button type="button" onClick={() => setErase((v) => !v)} className={`rounded-md px-3 py-1 text-xs font-bold ${erase ? 'bg-white text-navy-900' : 'bg-white/15'}`}>Eraser</button>
        <span className="flex-1" />
        <button type="button" onClick={undo} aria-label="Undo" className="grid h-8 w-8 place-items-center rounded-md bg-white/15"><HiArrowUturnLeft size={16} /></button>
        <button type="button" onClick={clearAll} aria-label="Clear board" className="grid h-8 w-8 place-items-center rounded-md bg-white/15"><HiTrash size={16} /></button>
      </div>
      <div ref={wrap} className="grid min-h-0 flex-1 place-items-center overflow-hidden rounded-lg bg-navy-800/60">
        <canvas ref={canvas} className="touch-none rounded-md bg-white shadow-float" style={{ cursor: erase ? 'cell' : 'crosshair' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} />
      </div>
    </div>
  );
});

export default Whiteboard;
