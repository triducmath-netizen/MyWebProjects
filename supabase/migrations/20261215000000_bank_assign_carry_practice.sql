-- =====================================================================
-- Giao đề luyện tập cho lớp: em đã làm đề đó ở tab "Luyện đề & bài trực tuyến"
-- thì bài giáo viên giao tính là ĐÃ LÀM, dùng luôn bài làm và điểm cũ.
--
--   * assign_bank_quiz() chép đề luyện tập thành đề của lớp (source_quiz_id = đề gốc).
--     Nay máy chủ chép thêm lượt làm ĐÃ NỘP của từng em ở đề gốc sang bản của lớp
--     (câu trả lời, điểm, chi tiết chấm — đổi mã câu theo thứ tự câu).
--   * Em nộp đề luyện tập SAU khi thầy cô đã giao (còn trong hạn, em chưa bắt đầu bài giao)
--     cũng được tính luôn.
--   * Các bài đã giao trước đây cũng được bổ sung ngay khi chạy file này.
--   * Em đã làm bản giao trước của cùng đề (quiz_done_elsewhere) thì bỏ qua như cũ.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

-- Chép lượt làm đã nộp của em p_student ở đề gốc sang bản giao p_quiz (nếu em chưa có lượt ở bản giao).
-- Trả về true nếu có chép.
create or replace function public.carry_practice_attempt(p_quiz bigint, p_student bigint) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare z public.quizzes; src public.quiz_attempts; idmap jsonb; ans jsonb; det jsonb;
begin
  select * into z from public.quizzes where id = p_quiz;
  if not found or z.class_id is null or z.homework_id is not null or z.source_quiz_id is null then return false; end if;
  if not exists (select 1 from public.students s where s.id = p_student and s.class_id = z.class_id
                 and (z.student_id is null or z.student_id = s.id)) then return false; end if;
  if exists (select 1 from public.quiz_attempts a where a.quiz_id = p_quiz and a.student_id = p_student) then return false; end if;
  if public.quiz_done_elsewhere(p_quiz, p_student) then return false; end if;

  select a.* into src from public.quiz_attempts a
   join public.quizzes o on o.id = a.quiz_id and o.class_id is null
   where a.quiz_id = z.source_quiz_id and a.student_id = p_student and a.submitted_at is not null
     and (z.due_at is null or a.submitted_at < z.due_at);
  if not found then return false; end if;

  -- Mã câu đề gốc → mã câu bản giao, ghép theo thứ tự câu.
  select coalesce(jsonb_object_agg(o.id::text, n.id::text), '{}') into idmap
  from (select id, row_number() over (order by position, id) rn from public.quiz_questions where quiz_id = z.source_quiz_id) o
  join (select id, row_number() over (order by position, id) rn from public.quiz_questions where quiz_id = p_quiz) n
    on n.rn = o.rn;

  select coalesce(jsonb_object_agg(idmap ->> e.key, e.value), '{}') into ans
    from jsonb_each(coalesce(src.answers, '{}')) e where idmap ? e.key;
  if src.detail is not null and jsonb_typeof(src.detail) = 'object' then
    select coalesce(jsonb_object_agg(idmap ->> e.key, e.value), '{}') into det
      from jsonb_each(src.detail) e where idmap ? e.key;
  end if;

  insert into public.quiz_attempts (quiz_id, student_id, started_at, deadline_at, submitted_at,
                                    answers, score, max_score, detail, mode)
  values (p_quiz, p_student, src.started_at, src.deadline_at, src.submitted_at,
          ans, src.score, src.max_score, det, src.mode)
  on conflict (quiz_id, student_id) do nothing;
  return found;
end $$;

-- Chép cho mọi em của lớp; trả về số em được tính đã làm.
create or replace function public.carry_practice_attempts(p_quiz bigint) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare z public.quizzes; st record; n int := 0;
begin
  select * into z from public.quizzes where id = p_quiz;
  if not found or z.class_id is null or z.homework_id is not null or z.source_quiz_id is null then return 0; end if;
  for st in select s.id from public.students s where s.class_id = z.class_id
                                                 and (z.student_id is null or z.student_id = s.id) loop
    if public.carry_practice_attempt(p_quiz, st.id) then n := n + 1; end if;
  end loop;
  return n;
end $$;

revoke execute on function public.carry_practice_attempt(bigint, bigint), public.carry_practice_attempts(bigint)
  from public, anon, authenticated;

-- Giao đề luyện tập: chép đề rồi tính luôn các em đã làm đề gốc.
create or replace function public.assign_bank_quiz(p_class bigint, p_quiz bigint,
  p_due timestamptz default null, p_time_limit integer default null) returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare src public.quizzes; nid bigint; qn bigint; q record;
begin
  if not public.can_manage_class(p_class) then raise exception 'Bạn không có quyền giao bài cho lớp này'; end if;
  select * into src from public.quizzes where id = p_quiz;
  if not found or src.class_id is not null or src.usage <> 'practice' or not src.published then
    raise exception 'Đề không có trong ngân hàng hoặc đang ẩn';
  end if;
  if not exists (select 1 from public.quiz_questions where quiz_id = p_quiz) then raise exception 'Đề chưa có câu hỏi nào'; end if;
  if p_due is not null and p_due <= now() then raise exception 'Hạn nộp phải sau thời điểm hiện tại'; end if;
  if p_time_limit is not null and (p_time_limit < 1 or p_time_limit > 600) then raise exception 'Thời gian làm bài không hợp lệ'; end if;

  insert into public.quizzes (class_id, source_quiz_id, title, description, time_limit_min, due_at,
                              show_key_after, published, created_by, grade, topic, level, usage, sort_order)
  values (p_class, src.id, src.title, src.description, p_time_limit, p_due,
          'submit', true, (select auth.uid()), src.grade, src.topic, src.level, 'practice', src.sort_order)
  returning id into nid;
  for q in select * from public.quiz_questions where quiz_id = src.id order by position, id loop
    insert into public.quiz_questions (quiz_id, position, kind, prompt, image_path, options, points)
    values (nid, q.position, q.kind, q.prompt, q.image_path, q.options, q.points)
    returning id into qn;
    insert into public.quiz_keys (question_id, answer, explanation, explanation_image_path)
    select qn, k.answer, k.explanation, k.explanation_image_path from public.quiz_keys k where k.question_id = q.id;
  end loop;
  perform public.carry_practice_attempts(nid);
  return nid;
end $$;

-- Em nộp đề luyện tập sau khi đã được giao: tính luôn cho bài giao còn trong hạn.
create or replace function public.carry_practice_on_submit() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
declare c record;
begin
  if new.submitted_at is null or (tg_op = 'UPDATE' and old.submitted_at is not null) then return null; end if;
  if not exists (select 1 from public.quizzes o where o.id = new.quiz_id and o.class_id is null) then return null; end if;
  for c in select z.id from public.quizzes z
            where z.source_quiz_id = new.quiz_id and z.class_id is not null and z.homework_id is null
              and (z.due_at is null or new.submitted_at < z.due_at) loop
    perform public.carry_practice_attempt(c.id, new.student_id);
  end loop;
  return null;
end $$;
revoke execute on function public.carry_practice_on_submit() from public, anon, authenticated;

drop trigger if exists carry_practice_on_submit on public.quiz_attempts;
create trigger carry_practice_on_submit
  after insert or update of submitted_at on public.quiz_attempts
  for each row execute function public.carry_practice_on_submit();

-- Bổ sung cho các bài đã giao trước đây.
do $$
declare z record;
begin
  for z in select id from public.quizzes
            where class_id is not null and homework_id is null and source_quiz_id is not null
            order by created_at, id loop
    perform public.carry_practice_attempts(z.id);
  end loop;
end $$;

grant execute on all functions in schema public to service_role;

-- Báo cho máy chủ API nạp lại danh sách hàm mới.
notify pgrst, 'reload schema';
