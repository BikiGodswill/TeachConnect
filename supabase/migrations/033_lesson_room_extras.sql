-- Hutors — 033: video classroom extras. Saved lesson chat and shared files, visible only to the people in that lesson.

create or replace function is_lesson_party(p_booking uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from bookings b where b.id = p_booking and auth.uid() in (b.student_id, b.teacher_id, b.booked_by));
$$;
grant execute on function is_lesson_party(uuid) to authenticated;

-- Used by the storage rules: the first folder of a file path is the booking id.
create or replace function lesson_folder_ok(p_folder text) returns boolean
language sql stable security definer set search_path = public as $$
  select case when p_folder ~ '^[0-9a-f-]{36}$' then is_lesson_party(p_folder::uuid) else false end;
$$;
grant execute on function lesson_folder_ok(text) to authenticated;

create table if not exists lesson_messages (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references bookings(id) on delete cascade,
  sender_id   uuid not null references users(id) on delete cascade,
  sender_name text not null default '',
  body        text not null default '' check (char_length(body) <= 2000),
  file_path   text,
  file_name   text,
  file_size   bigint,
  created_at  timestamptz not null default now()
);
create index if not exists lesson_messages_booking_idx on lesson_messages (booking_id, created_at);
alter table lesson_messages enable row level security;

drop policy if exists "lesson chat read" on lesson_messages;
create policy "lesson chat read" on lesson_messages for select using (is_lesson_party(booking_id) or is_admin());
drop policy if exists "lesson chat write" on lesson_messages;
create policy "lesson chat write" on lesson_messages for insert with check (sender_id = auth.uid() and is_lesson_party(booking_id));
grant select, insert on lesson_messages to authenticated;

-- Private bucket for files shared during a lesson (25 MB each): path = <booking id>/<file>
insert into storage.buckets (id, name, public, file_size_limit) values ('lesson-files', 'lesson-files', false, 26214400)
  on conflict (id) do update set file_size_limit = excluded.file_size_limit;
drop policy if exists "lesson files read" on storage.objects;
create policy "lesson files read" on storage.objects for select using (bucket_id = 'lesson-files' and lesson_folder_ok((storage.foldername(name))[1]));
drop policy if exists "lesson files write" on storage.objects;
create policy "lesson files write" on storage.objects for insert with check (bucket_id = 'lesson-files' and lesson_folder_ok((storage.foldername(name))[1]));
