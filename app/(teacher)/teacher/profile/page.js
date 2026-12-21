import { getSessionUser } from '@/lib/supabase/auth-server';
import TeacherProfileForm from '@/components/profile/TeacherProfileForm';
import BaseLocationCard from '@/components/profile/BaseLocationCard';
import VerificationPanel from '@/components/profile/VerificationPanel';
import EmailPrefToggle from '@/components/forms/EmailPrefToggle';
import DeleteAccount from '@/components/forms/DeleteAccount';
import ProfileHeader from '@/components/profile/ProfileHeader';

export const metadata = { title: 'Profile' };

export default async function TeacherProfile({ searchParams }) {
  const { db, user, profile } = await getSessionUser();
  const [{ data: tp }, { data: base }, { data: allSubjects }, { data: mine }, { data: quals }, { data: docs }, { data: u }] = await Promise.all([
    db.from('teacher_profiles').select('*').eq('id', user.id).maybeSingle(),
    db.from('teacher_base_locations').select('teacher_id').eq('teacher_id', user.id).maybeSingle(),
    db.from('subjects').select('id,name').order('name'),
    db.from('teacher_subjects').select('subject_id').eq('teacher_id', user.id),
    db.from('teacher_qualifications').select('*').eq('teacher_id', user.id).order('year', { ascending: false }),
    db.from('verification_documents').select('id,doc_type,status,review_note,created_at').eq('teacher_id', user.id).order('created_at', { ascending: false }),
    db.from('users').select('phone').eq('id', user.id).maybeSingle(),
  ]);
  const { data: questions } = await db.from('verification_questions').select('id,question,answer,answered_at,created_at,question_file,question_file_name,answer_file,answer_file_name').eq('teacher_id', user.id).order('created_at'); // empty until migration 019
  const subjectList = allSubjects || (await db.from('subjects').select('id,name').order('name')).data || [];
  return (
    <div className="max-w-3xl space-y-8">
      {searchParams?.welcome && (
        <div className="rounded-xl bg-teal-100 p-5 text-sm">
          <p className="text-base font-bold">Welcome to Hutors! Let’s set up your profile.</p>
          <p className="mt-1">Add a short bio, your price and the subjects you teach below. <b>Students cannot find or book you until you do.</b> Then add your photo and documents to get verified.</p>
        </div>
      )}
      <h1 className="text-3xl font-extrabold">Your teaching profile</h1>
      <ProfileHeader userId={user.id} name={profile?.full_name} url={profile?.avatar_url} />
      <VerificationPanel userId={user.id} status={tp?.verification} docs={docs || []} questions={questions || []} />
      <BaseLocationCard has={!!base} />
      <TeacherProfileForm userId={user.id} user={{ ...profile, phone: u?.phone }} tp={tp || {}} allSubjects={subjectList}
        selected={(mine || []).map((m) => m.subject_id)} quals={quals || []} />
      <EmailPrefToggle />
      <DeleteAccount />
    </div>
  );
}
