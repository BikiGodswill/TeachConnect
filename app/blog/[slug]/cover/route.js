import { ImageResponse } from 'next/og';
import { getResource } from '@/lib/resources';

// Featured image for each article (also used for sharing on social media): green background, the article title, the Hutors name.
export async function GET(_req, { params }) {
  const r = getResource(params.slug);
  const title = r ? r.title : 'Hutors';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)', color: 'white' }}>
        <div style={{ fontSize: 34, fontWeight: 700, opacity: 0.9 }}>Hutors · Blog</div>
        <div style={{ fontSize: title.length > 60 ? 58 : 70, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 28, opacity: 0.85 }}>Find trusted tutors online and near you · hutors.com</div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'cache-control': 'public, max-age=86400, s-maxage=604800' } },
  );
}
