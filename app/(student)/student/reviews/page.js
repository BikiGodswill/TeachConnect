import { getSessionUser } from '@/lib/supabase/auth-server';
import MyReviews from '@/components/reviews/MyReviews';

export const metadata = { title: 'Reviews — Teacher Connect' };
export default async function Page() {
  const { db, user } = await getSessionUser();
  return <MyReviews db={db} userId={user.id} viewer="STUDENT" />;
}
