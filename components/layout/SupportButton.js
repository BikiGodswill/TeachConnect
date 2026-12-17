'use client';
import { usePathname } from 'next/navigation';
import { FaWhatsapp } from 'react-icons/fa';
import { whatsappLink } from '@/lib/support';

/** Floating "Chat with support" button on every page. Opens WhatsApp with a ready message. */
export default function SupportButton() {
  const path = usePathname();
  if (path?.startsWith('/classroom')) return null; // keep the live classroom uncluttered
  const href = whatsappLink(`Hello Teacher Connect, I need help. (page: ${path || '/'})`);
  return (
    <div className="fixed bottom-20 right-4 z-[60] lg:bottom-6 lg:right-6">
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Contact support on WhatsApp"
        className="group relative flex h-14 items-center gap-2.5 rounded-full bg-[#25D366] pl-4 pr-5 text-white shadow-neon transition duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95">
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/30 [animation-duration:2.5s]" />
        <FaWhatsapp size={28} className="relative shrink-0" />
        <span className="relative leading-tight">
          <span className="block text-sm font-bold">Contact support</span>
          <span className="hidden text-[11px] font-medium opacity-90 sm:block">Chat with us on WhatsApp</span>
        </span>
      </a>
    </div>
  );
}
