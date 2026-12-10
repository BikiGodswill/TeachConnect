'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { FaWhatsapp } from 'react-icons/fa';
import { whatsappLink } from '@/lib/support';

/** Floating "Chat with support" button on every page. Opens WhatsApp with a ready message. */
export default function SupportButton() {
  const path = usePathname();
  const [hint, setHint] = useState(false);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('tc-support-hint') === '1'; } catch { /* storage blocked */ }
    if (seen) return undefined;
    const open = setTimeout(() => setHint(true), 6000);
    const close = setTimeout(() => { setHint(false); try { sessionStorage.setItem('tc-support-hint', '1'); } catch { /* ignore */ } }, 14000);
    return () => { clearTimeout(open); clearTimeout(close); };
  }, []);
  if (path?.startsWith('/classroom')) return null; // keep the live classroom uncluttered
  const href = whatsappLink(`Hello Teacher Connect, I need help. (page: ${path || '/'})`);
  return (
    <div className="fixed bottom-20 right-4 z-[60] flex items-center gap-3 lg:bottom-6 lg:right-6">
      {hint && <span className="glass animate-fade-up hidden rounded-full px-4 py-2 text-xs font-semibold sm:block">Need help? Chat with us</span>}
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Contact support on WhatsApp"
        className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-neon transition duration-300 hover:-translate-y-1 hover:scale-110 active:scale-95">
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40 [animation-duration:2.5s]" />
        <FaWhatsapp size={30} className="relative" />
      </a>
    </div>
  );
}
