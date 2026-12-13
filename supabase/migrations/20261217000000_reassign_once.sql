-- =====================================================================
-- Giao bài từ ngân hàng: không giao trùng, giao lại chỉ tính một lần
--
--   * assign_bank_quiz(): lớp đang có bản giao CÒN HIỆU LỰC của đề (chưa thu hồi,
--     chưa quá hạn hoặc không đặt hạn) thì không giao thêm được.
--   * Đã quá hạn và được giao lại: em chưa làm bản cũ chỉ còn bản mới. Bản cũ không còn
--     hiện cho học sinh / phụ huynh, không tính "không nộp" (0 điểm). Em đã làm thì giữ
--     bài và điểm cũ, không phải làm lại (như trước).
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

-- Em p_student đã làm (bắt đầu hoặc nộp) một bản giao khác của cùng đề với p_quiz chưa?
create or replace function public.quiz_done_before(p_quiz bigint, p_student bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.quizzes z
    join public.quizzes o on o.id <> z.id and o.class_id is not null
      and ((z.homework_id is not null and o.homework_id is not null
            and o.grade = z.grade and o.topic = z.topic)
        or (z.homework_id is null and o.homework_id is null
            and z.source_quiz_id is not null and o.source_quiz_id = z.source_quiz_id))
    join public.quiz_attempts a on a.quiz_id = o.id and a.student_id = p_student
    where z.id = p_quiz and z.class_id is not null and p_student is not null);
$$;

-- Bản giao p_quiz đã quá hạn, em chưa làm, và đã có bản giao mới hơn của cùng đề cho em.
create or replace function public.quiz_replaced(p_quiz bigint, p_student bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.quizzes z
    join public.quizzes n on n.class_id = z.class_id and n.published
      and (n.created_at, n.id) > (z.created_at, z.id)
      and ((z.homework_id is not null and n.homework_id is not null and n.homework_id <> z.homework_id
            and n.grade = z.grade and n.topic = z.topic and n.student_id = p_student)
        or (z.homework_id is null and n.homework_id is null
            and z.source_quiz_id is not null and n.source_quiz_id = z.source_quiz_id))
    where z.id = p_quiz and p_student is not null and z.due_at <= now()
      and not exists (select 1 from public.quiz_attempts a where a.quiz_id = z.id and a.student_id = p_student));
$$;

-- "Bản giao này em không phải làm / không tính": đã làm ở bản khác, hoặc đã được thay bằng bản mới.
-- Chính sách xem đề, danh sách của phụ huynh, start_quiz và báo cáo tuần đều hỏi qua hàm này.
create or replace function public.quiz_done_elsewhere(p_quiz bigint, p_student bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.quiz_done_before(p_quiz, p_student) or public.quiz_replaced(p_quiz, p_student);
$$;

-- Giáo viên: các em của lớp đã làm đề này ở lần giao trước (không gồm bản bị thay).
create or replace function public.quiz_done_elsewhere_students(p_quiz bigint) returns setof bigint
language sql stable security definer set search_path = '' as $$
  select s.id from public.students s
  join public.quizzes z on z.id = p_quiz
  where public.can_manage_class(z.class_id)
    and s.class_id = z.class_id
    and public.quiz_done_before(p_quiz, s.id);
$$;

-- Giáo viên: trong các bản giao p_quizzes, cặp (đề, học sinh) nào đã được thay bằng bản giao mới.
-- Trả về một mảng jsonb để không bị giới hạn số dòng.
create or replace function public.quiz_replaced_pairs(p_quizzes bigint[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('quiz_id', z.id, 'student_id', s.id)), '[]')
  from public.quizzes z
  join public.students s on s.class_id = z.class_id and (z.student_id is null or s.id = z.student_id)
  where z.id = any(p_quizzes) and public.can_manage_class(z.class_id)
    and public.quiz_replaced(z.id, s.id);
$$;

revoke execute on function public.quiz_done_before(bigint, bigint), public.quiz_replaced(bigint, bigint),
  public.quiz_done_elsewhere(bigint, bigint) from public, anon, authenticated;
revoke execute on function public.quiz_replaced_pairs(bigint[]) from public, anon;
grant execute on function public.quiz_replaced_pairs(bigint[]) to authenticated;

create or replace function public.assign_bank_quiz(p_class bigint, p_quiz bigint,
  p_due timestamptz default null, p_time_limit integer default null) returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare src public.quizzes; nid bigint; qn bigint; q record; cur record;
begin
  if not public.can_manage_class(p_class) then raise exception 'Bạn không có quyền giao bài cho lớp này'; end if;
  select * into src from public.quizzes where id = p_quiz;
  if not found or src.class_id is not null or src.usage <> 'practice' or not src.published then
    raise exception 'Đề không có trong ngân hàng hoặc đang ẩn';
  end if;
  if not exists (select 1 from public.quiz_questions where quiz_id = p_quiz) then raise exception 'Đề chưa có câu hỏi nào'; end if;
  if p_due is not null and p_due <= now() then raise exception 'Hạn nộp phải sau thời điểm hiện tại'; end if;
  if p_time_limit is not null and (p_time_limit < 1 or p_time_limit > 600) then raise exception 'Thời gian làm bài không hợp lệ'; end if;

  -- Khóa theo (lớp, đề) để bấm hai lần hoặc hai người cùng giao cũng chỉ ra một bản.
  perform pg_advisory_xact_lock(hashtextextended('assign_bank_quiz:' || p_class || ':' || p_quiz, 0));
  select z.due_at into cur from public.quizzes z
   where z.class_id = p_class and z.source_quiz_id = p_quiz and z.homework_id is null and z.published
     and (z.due_at is null or z.due_at > now())
   limit 1;
  if found then
    raise exception 'Lớp này đã được giao đề này và bài còn hiệu lực. Chỉ giao lại khi đã hết hạn hoặc đã thu hồi.';
  end if;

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

grant execute on all functions in schema public to service_role;

-- Báo cho máy chủ API nạp lại danh sách hàm mới.
notify pgrst, 'reload schema';
