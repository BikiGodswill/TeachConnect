import Link from 'next/link';

// Hutors monogram + name. The image is /public/logo.png.
export default function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Hutors home">
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${light ? 'bg-white' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width={40} height={40} className="h-10 w-10 object-contain" />
      </span>
      <span className={`font-heading text-xl font-extrabold ${light ? 'text-white' : 'text-navy-900'}`}>
        Hut<span className="text-teal-500">ors</span>
      </span>
    </Link>
  );
}
