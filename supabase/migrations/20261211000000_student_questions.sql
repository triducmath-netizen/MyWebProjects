-- =====================================================================
-- Hỏi đáp: học sinh hỏi bài giáo viên
--   * Học sinh chọn một giáo viên (bất kì giáo viên nào của trung tâm), gửi câu hỏi
--     kèm ảnh chụp đề / file PDF. Mỗi câu hỏi là một cuộc trao đổi nhiều lượt.
--   * Giáo viên được hỏi trả lời bằng lời nhắn + ảnh / PDF lời giải.
--   * Quản trị xem và trả lời được mọi câu hỏi.
--   * Phụ huynh đã liên kết xem được (chỉ xem, không gửi).
-- Đường dẫn file trong kho: qa/<id câu hỏi>/<tên file>.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

create table if not exists public.qa_threads (
  id             bigint generated always as identity primary key,
  student_id     bigint not null references public.students(id) on delete cascade,
  teacher_id     uuid references public.profiles(id) on delete set null,
  subject        text not null check (length(trim(subject)) between 1 and 200),
  -- waiting: chờ giáo viên trả lời; answered: giáo viên đã trả lời lượt mới nhất.
  status         text not null default 'waiting' check (status in ('waiting', 'answered')),
  -- Tên lưu lại lúc hỏi (giáo viên khác lớp không đọc được bảng students; học sinh không đọc được profiles).
  student_name   text not null default '',
  class_name     text not null default '',
  teacher_name   text not null default '',
  student_unread boolean not null default false,
  teacher_unread boolean not null default false,
  created_at     timestamptz not null default now(),
  last_at        timestamptz not null default now()
);
create index if not exists qa_threads_student_idx on public.qa_threads (student_id, last_at desc);
create index if not exists qa_threads_teacher_idx on public.qa_threads (teacher_id, last_at desc);

create table if not exists public.qa_messages (
  id           bigint generated always as identity primary key,
  thread_id    bigint not null references public.qa_threads(id) on delete cascade,
  author_id    uuid default auth.uid() references auth.users(id) on delete set null,
  from_teacher boolean not null,
  author_name  text not null default '',
  body         text not null default '' check (length(body) <= 4000),
  created_at   timestamptz not null default now()
);
create index if not exists qa_messages_thread_idx on public.qa_messages (thread_id, id);

create table if not exists public.qa_files (
  id         bigint generated always as identity primary key,
  message_id bigint not null references public.qa_messages(id) on delete cascade,
  path       text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists qa_files_message_idx on public.qa_files (message_id);

-- ---------- Hàm kiểm tra quyền ----------

-- Chính tài khoản của học sinh (không tính phụ huynh liên kết).
create or replace function public.is_student_self(sid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s where s.id = sid and s.parent_id = (select auth.uid()));
$$;

-- Xem cuộc trao đổi: học sinh, phụ huynh liên kết, giáo viên được hỏi, quản trị.
create or replace function public.can_view_qa(tid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.qa_threads t
    where t.id = tid
      and (public.is_parent_of(t.student_id) or t.teacher_id = (select auth.uid()) or public.is_admin())
  );
$$;

-- Gửi lời nhắn: chính học sinh, giáo viên được hỏi, quản trị.
create or replace function public.can_post_qa(tid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.qa_threads t
    where t.id = tid
      and (public.is_student_self(t.student_id)
           or (public.is_staff() and (t.teacher_id = (select auth.uid()) or public.is_admin())))
  );
$$;

create or replace function public.storage_qa_thread(object_name text) returns bigint
language sql immutable set search_path = '' as $$
  select case when (storage.foldername(object_name))[1] = 'qa'
               and coalesce((storage.foldername(object_name))[2] ~ '^[0-9]{1,18}$', false)
              then ((storage.foldername(object_name))[2])::bigint end;
$$;

-- ---------- Danh sách giáo viên để học sinh chọn ----------
-- Giáo viên phụ trách lớp của em đứng đầu (teaches_class = true).
create or replace function public.qa_teachers(p_student bigint)
returns table (id uuid, full_name text, teaches_class boolean)
language sql stable security definer set search_path = '' as $$
  select p.id,
         coalesce(nullif(trim(p.full_name), ''), 'Giáo viên'),
         exists (select 1 from public.teacher_classes tc
                 join public.students s on s.class_id = tc.class_id
                 where tc.teacher_id = p.id and s.id = p_student)
  from public.profiles p
  where public.is_parent_of(p_student) and p.role in ('teacher', 'admin')
  order by 3 desc, 2;
$$;

-- ---------- Tạo câu hỏi ----------
-- Tạo cuộc trao đổi (chưa có lời nhắn); sau đó tải file lên qa/<id>/ rồi gọi qa_post.
create or replace function public.qa_ask(p_student bigint, p_teacher uuid, p_subject text)
returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare v_id bigint; v_teacher text; v_student text; v_class text;
begin
  if not public.is_student_self(p_student) then raise exception 'Chỉ tài khoản của học sinh mới gửi câu hỏi được'; end if;
  select coalesce(nullif(trim(full_name), ''), 'Giáo viên') into v_teacher
    from public.profiles where id = p_teacher and role in ('teacher', 'admin');
  if not found then raise exception 'Không tìm thấy giáo viên'; end if;
  if length(trim(coalesce(p_subject, ''))) = 0 then raise exception 'Hãy ghi tiêu đề câu hỏi'; end if;
  -- Chống gửi dồn: tối đa 20 câu hỏi mới mỗi ngày.
  if (select count(*) from public.qa_threads where student_id = p_student and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Hôm nay em đã hỏi nhiều câu rồi. Em chờ thầy cô trả lời rồi hỏi tiếp nhé.';
  end if;
  select s.full_name, coalesce(c.name, '') into v_student, v_class
    from public.students s left join public.classes c on c.id = s.class_id where s.id = p_student;
  insert into public.qa_threads (student_id, teacher_id, subject, student_name, class_name, teacher_name)
  values (p_student, p_teacher, left(trim(p_subject), 200), v_student, v_class, v_teacher)
  returning id into v_id;
  return v_id;
end $$;

-- ---------- Gửi lời nhắn (kèm file đã tải lên qa/<id>/) ----------
create or replace function public.qa_post(p_thread bigint, p_body text, p_paths text[] default '{}')
returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare t public.qa_threads; v_msg bigint; v_teacher boolean; v_name text; p text;
begin
  if not public.can_post_qa(p_thread) then raise exception 'Không có quyền gửi vào câu hỏi này'; end if;
  select * into t from public.qa_threads where id = p_thread;
  p_body := coalesce(trim(p_body), '');
  p_paths := coalesce(p_paths, '{}');
  if p_body = '' and cardinality(p_paths) = 0 then raise exception 'Hãy viết lời nhắn hoặc chọn ảnh / PDF'; end if;
  if cardinality(p_paths) > 10 then raise exception 'Mỗi lần gửi tối đa 10 file'; end if;
  foreach p in array p_paths loop
    if public.storage_qa_thread(p) is distinct from p_thread then raise exception 'Đường dẫn file không hợp lệ'; end if;
  end loop;
  v_teacher := not public.is_student_self(t.student_id);
  if v_teacher then
    select coalesce(nullif(trim(full_name), ''), 'Giáo viên') into v_name
      from public.profiles where id = (select auth.uid());
  else
    v_name := t.student_name;
  end if;
  insert into public.qa_messages (thread_id, from_teacher, author_name, body)
  values (p_thread, v_teacher, coalesce(v_name, ''), p_body) returning id into v_msg;
  insert into public.qa_files (message_id, path) select v_msg, x from unnest(p_paths) x;
  update public.qa_threads set
    last_at = now(),
    status = case when v_teacher then 'answered' else 'waiting' end,
    student_unread = v_teacher,
    teacher_unread = not v_teacher
  where id = p_thread;
  return v_msg;
end $$;

-- Đánh dấu đã đọc (học sinh mở → hết "mới" phía học sinh; giáo viên được hỏi mở → hết "mới" phía giáo viên).
-- Phụ huynh / quản trị mở hộ thì không xóa dấu "mới" của người khác.
create or replace function public.qa_mark_read(p_thread bigint) returns void
language sql volatile security definer set search_path = '' as $$
  update public.qa_threads t set
    student_unread = case when public.is_student_self(t.student_id) then false else t.student_unread end,
    teacher_unread = case when t.teacher_id = (select auth.uid()) then false else t.teacher_unread end
  where t.id = p_thread;
$$;

-- Giáo viên chuyển câu hỏi cho giáo viên khác.
create or replace function public.qa_forward(p_thread bigint, p_teacher uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_name text;
begin
  if not public.is_staff() or not public.can_post_qa(p_thread) then raise exception 'Không có quyền'; end if;
  select coalesce(nullif(trim(full_name), ''), 'Giáo viên') into v_name
    from public.profiles where id = p_teacher and role in ('teacher', 'admin');
  if not found then raise exception 'Không tìm thấy giáo viên'; end if;
  update public.qa_threads set teacher_id = p_teacher, teacher_name = v_name, teacher_unread = true
  where id = p_thread;
end $$;

-- Danh sách giáo viên (cho giáo viên chọn người nhận khi chuyển câu hỏi).
create or replace function public.qa_staff_list() returns table (id uuid, full_name text)
language sql stable security definer set search_path = '' as $$
  select p.id, coalesce(nullif(trim(p.full_name), ''), 'Giáo viên') from public.profiles p
  where public.is_staff() and p.role in ('teacher', 'admin') order by 2;
$$;

-- ---------- RLS ----------
alter table public.qa_threads  enable row level security;
alter table public.qa_messages enable row level security;
alter table public.qa_files    enable row level security;

drop policy if exists "qa_threads_select" on public.qa_threads;
create policy "qa_threads_select" on public.qa_threads for select to authenticated
  using (public.can_view_qa(id));
-- Xóa: học sinh xóa câu hỏi của mình khi giáo viên chưa trả lời; quản trị xóa được mọi câu.
drop policy if exists "qa_threads_delete" on public.qa_threads;
create policy "qa_threads_delete" on public.qa_threads for delete to authenticated
  using (public.is_admin()
         or (public.is_student_self(student_id)
             and not exists (select 1 from public.qa_messages m where m.thread_id = qa_threads.id and m.from_teacher)));

drop policy if exists "qa_messages_select" on public.qa_messages;
create policy "qa_messages_select" on public.qa_messages for select to authenticated
  using (public.can_view_qa(thread_id));

drop policy if exists "qa_files_select" on public.qa_files;
create policy "qa_files_select" on public.qa_files for select to authenticated
  using (exists (select 1 from public.qa_messages m where m.id = message_id and public.can_view_qa(m.thread_id)));

-- Lời nhắn / file chỉ thêm qua qa_post (không ghi trực tiếp).
revoke all on public.qa_threads, public.qa_messages, public.qa_files from anon;
revoke insert, update, delete on public.qa_threads, public.qa_messages, public.qa_files from authenticated;
grant select on public.qa_threads, public.qa_messages, public.qa_files to authenticated;
grant delete on public.qa_threads to authenticated;
grant all on public.qa_threads, public.qa_messages, public.qa_files to service_role;

-- ---------- Kho file ----------
drop policy if exists "tdm_qa_select" on storage.objects;
create policy "tdm_qa_select" on storage.objects for select to authenticated
  using (bucket_id = 'tdm' and public.can_view_qa(public.storage_qa_thread(name)));
drop policy if exists "tdm_qa_insert" on storage.objects;
create policy "tdm_qa_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'tdm' and public.can_post_qa(public.storage_qa_thread(name)));
-- Xóa file vừa tải lên nhưng gửi lỗi (chưa gắn vào lời nhắn nào); quản trị dọn file của câu hỏi đã xóa.
drop policy if exists "tdm_qa_delete" on storage.objects;
create policy "tdm_qa_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'tdm' and (
    (public.can_post_qa(public.storage_qa_thread(name))
     and not exists (select 1 from public.qa_files f where f.path = name))
    or (public.is_admin() and public.storage_qa_thread(name) is not null
        and not exists (select 1 from public.qa_files f where f.path = name))));

revoke execute on function public.is_student_self(bigint), public.can_view_qa(bigint), public.can_post_qa(bigint),
  public.storage_qa_thread(text), public.qa_teachers(bigint), public.qa_ask(bigint, uuid, text),
  public.qa_post(bigint, text, text[]), public.qa_mark_read(bigint), public.qa_forward(bigint, uuid),
  public.qa_staff_list() from public, anon;
grant execute on function public.is_student_self(bigint), public.can_view_qa(bigint), public.can_post_qa(bigint),
  public.storage_qa_thread(text), public.qa_teachers(bigint), public.qa_ask(bigint, uuid, text),
  public.qa_post(bigint, text, text[]), public.qa_mark_read(bigint), public.qa_forward(bigint, uuid),
  public.qa_staff_list() to authenticated, service_role;

notify pgrst, 'reload schema';
