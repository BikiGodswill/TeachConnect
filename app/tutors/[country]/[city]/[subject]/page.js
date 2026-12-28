import { metadataFor, renderFor } from '@/components/seo/pages/resolve';

export const revalidate = 300;

export const generateMetadata = ({ params }) => metadataFor({ a: params.country, b: params.city, c: params.subject });
export default async function Page({ params }) { return renderFor({ a: params.country, b: params.city, c: params.subject }); }
