import { permanentRedirect } from 'next/navigation';

// Old address /subjects/<subject>/<country>/<city>  ->  /tutors/<country>/<city>/<subject>
export default function OldSubjectCity({ params }) { permanentRedirect(`/tutors/${params.country}/${params.city}/${params.slug}`); }
