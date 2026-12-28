import { permanentRedirect } from 'next/navigation';

// Old address /subjects/<subject>  ->  /tutors/<subject>
export default function OldSubject({ params }) { permanentRedirect(`/tutors/${params.slug}`); }
