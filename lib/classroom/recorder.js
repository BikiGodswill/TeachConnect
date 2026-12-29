// Records the lesson in the browser: every video tile on one picture plus everyone's sound mixed together.
// The file is saved on the recorder's own device (nothing is uploaded). Chrome, Edge and Firefox save .webm, Safari saves .mp4.
export function recordingSupported() {
  return typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
}

function pickMime() {
  const list = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  return list.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
}

export function createRecorder({ getTiles, getStreams, label = 'Hutors lesson' }) {
  const W = 1280, H = 720;
  let rec = null, timer = null, ctx = null, canvas = null, audio = null, dest = null;
  const chunks = [], mixed = new Set();

  const addAudio = () => {
    for (const s of getStreams()) {
      if (!s || mixed.has(s.id) || !s.getAudioTracks().length) continue;
      try { audio.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(dest); mixed.add(s.id); } catch { /* ignore */ }
    }
  };

  const draw = () => {
    const tiles = getTiles();
    ctx.fillStyle = '#0B1437'; ctx.fillRect(0, 0, W, H);
    const n = Math.max(tiles.length, 1), cols = n <= 1 ? 1 : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const w = W / cols, h = H / rows;
    tiles.forEach((t, i) => {
      const x = (i % cols) * w, y = Math.floor(i / cols) * h;
      const v = t.el;
      if (v && v.videoWidth && t.showVideo) {
        const r = Math.min(w / v.videoWidth, h / v.videoHeight), dw = v.videoWidth * r, dh = v.videoHeight * r;
        ctx.drawImage(v, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#168F7D'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.min(w, h) / 5}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((t.name || '?').charAt(0).toUpperCase(), x + w / 2, y + h / 2);
      }
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x + 8, y + h - 34, Math.min(w - 16, 260), 26);
      ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(t.name || '', x + 16, y + h - 21);
    });
    addAudio();
  };

  return {
    start() {
      canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; ctx = canvas.getContext('2d');
      audio = new (window.AudioContext || window.webkitAudioContext)(); dest = audio.createMediaStreamDestination();
      draw(); timer = setInterval(draw, 1000 / 24);
      const out = new MediaStream([...canvas.captureStream(24).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mime = pickMime();
      rec = new MediaRecorder(out, mime ? { mimeType: mime, videoBitsPerSecond: 1_500_000 } : undefined);
      rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
      rec.start(2000);
    },
    stop() {
      return new Promise((resolve) => {
        clearInterval(timer);
        const finish = () => {
          const type = rec?.mimeType || 'video/webm';
          const blob = new Blob(chunks, { type });
          const ext = type.includes('mp4') ? 'mp4' : 'webm';
          const d = new Date(), pad = (n) => String(n).padStart(2, '0');
          const name = `${label.replace(/[^\w-]+/g, '-')}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.${ext}`;
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 60000);
          audio?.close?.().catch?.(() => {});
          resolve({ name, size: blob.size });
        };
        if (rec && rec.state !== 'inactive') { rec.onstop = finish; rec.stop(); } else finish();
      });
    },
  };
}
