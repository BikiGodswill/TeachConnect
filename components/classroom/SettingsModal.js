'use client';
import { useEffect, useState } from 'react';

// Pick the microphone, camera and speaker, and the language of live captions.
export default function SettingsModal({ onClose, onSwitch, onSink, capLang, setCapLang, capSupported, current }) {
  const [devs, setDevs] = useState({ audioinput: [], videoinput: [], audiooutput: [] });
  useEffect(() => {
    navigator.mediaDevices?.enumerateDevices().then((list) => {
      const g = { audioinput: [], videoinput: [], audiooutput: [] };
      list.forEach((d) => { if (g[d.kind]) g[d.kind].push(d); });
      setDevs(g);
    }).catch(() => {});
  }, []);
  const sinkOk = typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;
  const Sel = ({ label, kind, onChange, value }) => (
    <label className="block text-xs font-bold text-white/70">{label}
      <select defaultValue={value || ''} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white">
        {!devs[kind].length && <option value="">Default</option>}
        {devs[kind].map((d, i) => <option key={d.deviceId || i} value={d.deviceId} className="text-black">{d.label || `${label} ${i + 1}`}</option>)}
      </select>
    </label>
  );
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="w-full max-w-md space-y-4 rounded-xl bg-navy-800 p-6 text-white shadow-float">
        <h2 className="text-lg font-extrabold">Settings</h2>
        <Sel label="Microphone" kind="audioinput" value={current.mic} onChange={(id) => onSwitch('audio', id)} />
        <Sel label="Camera" kind="videoinput" value={current.cam} onChange={(id) => onSwitch('video', id)} />
        {sinkOk && <Sel label="Speaker" kind="audiooutput" onChange={onSink} />}
        {capSupported && (
          <label className="block text-xs font-bold text-white/70">Live captions language
            <select value={capLang} onChange={(e) => setCapLang(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white">
              <option value="en-US" className="text-black">English</option><option value="fr-FR" className="text-black">Français</option>
            </select>
          </label>
        )}
        <button type="button" onClick={onClose} className="btn-teal w-full">Done</button>
      </div>
    </div>
  );
}
