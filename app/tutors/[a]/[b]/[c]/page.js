import { metadataFor, renderFor } from '@/components/seo/pages/resolve';

export const revalidate = 300;

export const generateMetadata = ({ params }) => metadataFor({ a: params.a, b: params.b, c: params.c });
export default async function Page({ params }) { return renderFor({ a: params.a, b: params.b, c: params.c }); }
