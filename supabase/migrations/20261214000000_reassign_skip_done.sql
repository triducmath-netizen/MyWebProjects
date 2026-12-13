-- =====================================================================
-- Giao lại đề đã giao: em nào đã làm đề đó rồi thì KHÔNG làm lại.
--   * Giao lại đề ngân hàng (assign_bank_quiz) tạo một bản sao mới cho lớp, cùng source_quiz_id.
--     Em đã có lượt làm ở bản sao trước → bản mới không hiện, không bắt đầu được,
--     không tính "không nộp" (0 điểm) trong báo cáo.
--   * Giao lại bài về nhà theo bài (assign_homework, cùng khối + cùng bài): em đã làm
--     ở lượt giao trước thì không được giao đề mới.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

-- Em p_student đã làm (bắt đầu hoặc nộp) một bản giao khác của cùng đề với p_quiz chưa?
create or replace function public.quiz_done_elsewhere(p_quiz bigint, p_student bigint) returns boolean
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

-- Giáo viên: các em của lớp đã làm đề này ở lần giao trước.
create or replace function public.quiz_done_elsewhere_students(p_quiz bigint) returns setof bigint
language sql stable security definer set search_path = '' as $$
  select s.id from public.students s
  join public.quizzes z on z.id = p_quiz
  where public.can_manage_class(z.class_id)
    and s.class_id = z.class_id
    and public.quiz_done_elsewhere(p_quiz, s.id);
$$;

-- Dùng trong chính sách xem đề: chỉ hỏi cho em của chính tài khoản đang đăng nhập.
create or replace function public.my_quiz_done_elsewhere(qid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.quiz_done_elsewhere(qid, public.my_student_for_quiz(qid));
$$;

revoke execute on function public.quiz_done_elsewhere(bigint, bigint) from public, anon, authenticated;
revoke execute on function public.my_quiz_done_elsewhere(bigint) from public, anon;
grant execute on function public.my_quiz_done_elsewhere(bigint) to authenticated;
revoke execute on function public.quiz_done_elsewhere_students(bigint) from public, anon;
grant execute on function public.quiz_done_elsewhere_students(bigint) to authenticated;

-- Học sinh không thấy bản giao lại của đề mình đã làm (bản đã làm vẫn thấy qua has_my_attempt).
alter policy "quizzes_select" on public.quizzes
  using (public.can_manage_class(class_id)
         or (class_id is null and public.is_staff())
         or (published and class_id is null and usage = 'practice'
             and exists (select 1 from public.students s where s.parent_id = (select auth.uid())))
         or (published and class_id is not null and public.my_student_for_quiz(id) is not null
             and not public.my_quiz_done_elsewhere(id))
         or public.has_my_attempt(id));

-- Phụ huynh: danh sách đề của con, bỏ bản giao lại của đề con đã làm.
create or replace function public.child_quiz_list(p_student bigint)
returns setof public.quizzes
language plpgsql stable security definer set search_path = '' as $$
declare
  s public.students;
  g smallint;
begin
  if not public.is_parent_of(p_student) then
    raise exception 'Không có quyền';
  end if;
  select * into s from public.students where id = p_student;
  select c.grade into g from public.classes c where c.id = s.class_id;
  return query
    select z.* from public.quizzes z
    where z.published
      and (
        (z.class_id is not null and (z.student_id = s.id or (z.student_id is null and z.class_id = s.class_id))
         and (exists (select 1 from public.quiz_attempts a where a.quiz_id = z.id and a.student_id = s.id)
              or not public.quiz_done_elsewhere(z.id, s.id)))
        or (z.class_id is null and z.usage = 'practice' and z.grade = g)
      );
end $$;

-- Bắt đầu làm bài: chặn bản giao lại của đề em đã làm.
create or replace function public.start_quiz(p_quiz bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare z public.quizzes; sid bigint; att public.quiz_attempts; dl timestamptz;
begin
  select * into z from public.quizzes where id = p_quiz;
  if not found then raise exception 'Không tìm thấy bài kiểm tra'; end if;
  sid := public.my_student_for_quiz(p_quiz);
  if sid is null then raise exception 'Bài kiểm tra này không dành cho lớp của bạn'; end if;

  select * into att from public.quiz_attempts where quiz_id = p_quiz and student_id = sid;
  if found then
    return jsonb_build_object('attempt_id', att.id, 'deadline_at', att.deadline_at,
                              'submitted', att.submitted_at is not null, 'answers', att.answers);
  end if;

  if public.quiz_done_elsewhere(p_quiz, sid) then raise exception 'Em đã làm đề này ở lần giao trước'; end if;
  if not z.published then raise exception 'Bài kiểm tra chưa được mở'; end if;
  if z.opens_at is not null and now() < z.opens_at then raise exception 'Bài kiểm tra chưa đến giờ mở'; end if;
  if z.due_at is not null and now() >= z.due_at then raise exception 'Bài kiểm tra đã hết hạn nộp'; end if;

  dl := case when z.time_limit_min is null then null else now() + make_interval(mins => z.time_limit_min) end;
  if z.due_at is not null and (dl is null or z.due_at < dl) then dl := z.due_at; end if;

  insert into public.quiz_attempts (quiz_id, student_id, deadline_at)
  values (p_quiz, sid, dl) returning * into att;
  return jsonb_build_object('attempt_id', att.id, 'deadline_at', att.deadline_at,
                            'submitted', false, 'answers', att.answers);
end $$;

-- Giao bài về nhà: bỏ qua em đã làm bài về nhà của cùng bài học ở lượt giao trước.
create or replace function public.homework_fill(p_homework bigint) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare h public.homework; st record; pick bigint; n int := 0;
begin
  select * into h from public.homework where id = p_homework;
  for st in
    select s.id from public.students s
    where s.class_id = h.class_id
      and not exists (select 1 from public.quizzes c where c.homework_id = h.id and c.student_id = s.id)
      and not exists (select 1 from public.quiz_attempts a
                      join public.quizzes c on c.id = a.quiz_id
                      where a.student_id = s.id and c.homework_id is not null and c.homework_id <> h.id
                        and c.grade = h.grade and c.topic = h.lesson)
    order by random()
  loop
    select v.id into pick
    from public.quizzes v
    where v.class_id is null and v.usage = 'homework' and v.published
      and v.grade = h.grade and v.topic = h.lesson
    order by (select count(*) from public.quizzes c where c.homework_id = h.id and c.source_quiz_id = v.id),
             random()
    limit 1;
    if pick is null then raise exception 'Bài "%" chưa có đề trong ngân hàng', h.lesson; end if;
    perform public.homework_copy_quiz(h.id, pick, st.id);
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.homework_fill(bigint) from public, anon, authenticated;

-- Báo cáo tuần: em đã làm đề ở lần giao trước thì không tính bản giao lại (không ghi "không nộp").
create or replace function public.week_report_internal(p_class bigint, p_week date, p_student bigint, p_full boolean)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  w0 date := date_trunc('week', p_week)::date;
  w1 date := date_trunc('week', p_week)::date + 7;
  tz constant text := 'Asia/Ho_Chi_Minh';
  v_items jsonb; v_scores jsonb; v_students jsonb; v_analysis jsonb; v_class jsonb; v_practice jsonb; v_reports jsonb;
begin
  select jsonb_build_object('id', c.id, 'name', c.name, 'grade', c.grade) into v_class
    from public.classes c where c.id = p_class;

  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'code', s.code, 'full_name', s.full_name)
                            order by s.full_name, s.id), '[]')
    into v_students
    from public.students s where s.class_id = p_class and (p_student is null or s.id = p_student);

  -- Các bài trong tuần: bài kiểm tra giấy (theo tuần giáo viên chọn), bài trực tuyến của lớp
  -- và bài về nhà theo bài (theo hạn nộp, chưa có hạn thì theo ngày giao).
  create temp table if not exists _wr_items (key text, kind text, ref bigint, title text, max numeric,
                                             topic text, ord timestamptz, due timestamptz) on commit drop;
  truncate _wr_items;
  insert into _wr_items
  select 'a' || a.id, 'paper', a.id, a.title, a.max_score, null, a.created_at, null
    from public.assessments a
   where a.class_id = p_class and a.week_start >= w0 and a.week_start < w1;
  insert into _wr_items
  select 'q' || z.id, 'online', z.id, z.title, null, z.topic, coalesce(z.due_at, z.opens_at, z.created_at), z.due_at
    from public.quizzes z
   where z.class_id = p_class and z.homework_id is null and z.student_id is null and z.published
     and (coalesce(z.due_at, z.opens_at, z.created_at) at time zone tz)::date >= w0
     and (coalesce(z.due_at, z.opens_at, z.created_at) at time zone tz)::date < w1;
  insert into _wr_items
  select 'h' || h.id, 'homework', h.id, h.title, null, h.lesson, coalesce(h.due_at, h.created_at), h.due_at
    from public.homework h
   where h.class_id = p_class and h.published
     and (coalesce(h.due_at, h.created_at) at time zone tz)::date >= w0
     and (coalesce(h.due_at, h.created_at) at time zone tz)::date < w1;

  -- Điểm từng em (mọi em đang ở lớp, để tính trung bình lớp).
  create temp table if not exists _wr_scores (key text, student_id bigint, status text, score numeric, max numeric,
                                              comment text, result_id bigint, attempt_id bigint, quiz_id bigint,
                                              source_quiz_id bigint, mode text, submitted_at timestamptz) on commit drop;
  truncate _wr_scores;
  -- Bài giấy: chỉ em đã có điểm.
  insert into _wr_scores
  select i.key, r.student_id, case when r.score is null then 'pending' else 'done' end, r.score, i.max,
         r.comment, r.id, null, null, null, null, null
    from _wr_items i
    join public.results r on r.assessment_id = i.ref
    join public.students s on s.id = r.student_id and s.class_id = p_class
   where i.kind = 'paper';
  -- Bài trực tuyến: đề của lớp (mọi em) hoặc đề riêng của từng em (bài về nhà).
  insert into _wr_scores
  select i.key, s.id,
         case when at.submitted_at is not null then 'done'
              when at.id is not null then 'doing'
              when z.due_at is not null and z.due_at <= now() and s.created_at < z.due_at then 'missed'
              else 'todo' end,
         case when at.submitted_at is not null then at.score end,
         coalesce(at.max_score, (select sum(q.points) from public.quiz_questions q where q.quiz_id = z.id)),
         null, null, at.id, z.id, z.source_quiz_id, at.mode, at.submitted_at
    from _wr_items i
    join public.quizzes z on (i.kind = 'online' and z.id = i.ref)
                          or (i.kind = 'homework' and z.homework_id = i.ref)
    join public.students s on s.class_id = p_class and (z.student_id is null or s.id = z.student_id)
    left join public.quiz_attempts at on at.quiz_id = z.id and at.student_id = s.id
   where i.kind in ('online', 'homework')
     and (at.id is not null or not public.quiz_done_elsewhere(z.id, s.id));

  -- Bài tự luyện (đề luyện tập trong ngân hàng) em nộp trong tuần: mỗi lần làm một dòng.
  insert into _wr_scores
  select 'p' || at.id, s.id, 'done', at.score, at.max_score, null, null, at.id, z.id, z.source_quiz_id, at.mode, at.submitted_at
    from public.quiz_attempts at
    join public.quizzes z on z.id = at.quiz_id and z.class_id is null
    join public.students s on s.id = at.student_id and s.class_id = p_class
   where at.submitted_at is not null
     and (at.submitted_at at time zone tz)::date >= w0 and (at.submitted_at at time zone tz)::date < w1;

  -- Bài trực tuyến: điểm tối đa lấy theo đề (mọi em cùng thang).
  update _wr_items i set max = (select max(sc.max) from _wr_scores sc where sc.key = i.key)
   where i.kind <> 'paper';

  select coalesce(jsonb_agg(jsonb_build_object(
           'key', i.key, 'kind', i.kind, 'ref', i.ref, 'title', i.title, 'max', i.max, 'topic', i.topic,
           'due_at', i.due,
           'items', (select a.items from public.assessments a where i.kind = 'paper' and a.id = i.ref),
           'n_done', (select count(*) from _wr_scores sc where sc.key = i.key and sc.status = 'done' and sc.max > 0),
           'avg10', (select round(avg(sc.score / sc.max * 10), 2) from _wr_scores sc
                      where sc.key = i.key and sc.status = 'done' and sc.max > 0))
           order by i.ord, i.key), '[]')
    into v_items from _wr_items i;

  select coalesce(jsonb_agg(jsonb_build_object(
           'key', sc.key, 'student_id', sc.student_id, 'status', sc.status, 'score', sc.score, 'max', sc.max,
           'comment', sc.comment, 'result_id', sc.result_id, 'attempt_id', sc.attempt_id,
           'quiz_id', sc.quiz_id, 'source_quiz_id', sc.source_quiz_id, 'mode', sc.mode,
           'wrong_items', (select r.wrong_items from public.results r where r.id = sc.result_id))), '[]')
    into v_scores
    from _wr_scores sc where (p_student is null or sc.student_id = p_student) and sc.key not like 'p%';

  -- Tự luyện: kèm điểm trung bình (thang 10) của các bạn trong lớp làm cùng đề trong tuần.
  select coalesce(jsonb_agg(jsonb_build_object(
           'key', sc.key, 'student_id', sc.student_id, 'status', 'done', 'score', sc.score, 'max', sc.max,
           'attempt_id', sc.attempt_id, 'quiz_id', sc.quiz_id, 'mode', sc.mode, 'submitted_at', sc.submitted_at,
           'title', z.title, 'topic', z.topic, 'grade', z.grade,
           'avg10', (select round(avg(o.score / o.max * 10), 2) from _wr_scores o
                      where o.key like 'p%' and o.quiz_id = sc.quiz_id and o.max > 0),
           'n_done', (select count(*) from _wr_scores o where o.key like 'p%' and o.quiz_id = sc.quiz_id))
           order by sc.submitted_at), '[]')
    into v_practice
    from _wr_scores sc join public.quizzes z on z.id = sc.quiz_id
   where sc.key like 'p%' and (p_student is null or sc.student_id = p_student);

  select coalesce(jsonb_agg(jsonb_build_object('student_id', w.student_id, 'comment', w.comment,
           'sent_at', w.sent_at, 'updated_at', w.updated_at)), '[]')
    into v_reports
    from public.weekly_reports w join public.students s on s.id = w.student_id and s.class_id = p_class
   where w.week_start = w0 and (p_student is null or w.student_id = p_student);

  -- Chi tiết từng câu của các bài trực tuyến đã nộp (nhãn: của câu, thiếu thì lấy của đề gốc).
  select coalesce(jsonb_object_agg(sc.attempt_id::text, (
           select coalesce(jsonb_agg(jsonb_build_object(
                    'id', q.id, 'no', q.rn, 'position', q.position, 'kind', q.kind, 'points', q.points,
                    'earned', (at.detail ->> q.id::text)::numeric,
                    'muc', coalesce(q.muc, sq.muc), 'dang', coalesce(q.dang, sq.dang),
                    'kien_thuc', coalesce(q.kien_thuc, sq.kien_thuc), 'nang_luc', coalesce(q.nang_luc, sq.nang_luc),
                    'sai_y', case when q.kind = 'tf' then (
                       select string_agg(chr(97 + g), ', ' order by g) from generate_series(0, 3) g
                        where (at.answers -> q.id::text -> g) is distinct from (k.answer -> g)) end)
                  order by q.rn), '[]')
             from (select qq.*, row_number() over (order by qq.position, qq.id) as rn
                     from public.quiz_questions qq where qq.quiz_id = sc.quiz_id) q
             left join public.quiz_keys k on k.question_id = q.id
             left join lateral (select s2.* from public.quiz_questions s2
                                 where s2.quiz_id = sc.source_quiz_id and s2.position = q.position
                                 order by s2.id limit 1) sq on true
         )), '{}')
    into v_analysis
    from _wr_scores sc
    join public.quiz_attempts at on at.id = sc.attempt_id
    join public.quizzes z on z.id = sc.quiz_id
   where sc.status = 'done' and at.detail is not null
     and (p_student is null or sc.student_id = p_student)
     and (p_full or z.show_key_after = 'submit' or (z.due_at is not null and z.due_at <= now()));

  return jsonb_build_object(
    'week_start', w0, 'week_end', w1 - 1, 'class', v_class, 'students', v_students,
    'items', v_items, 'scores', v_scores, 'practice', v_practice, 'analysis', v_analysis,
    'reports', v_reports, 'full', p_full);
end $$;
grant execute on all functions in schema public to service_role;
revoke execute on function public.week_report_internal(bigint, date, bigint, boolean) from public, anon, authenticated;

-- Báo cho máy chủ API nạp lại danh sách hàm mới.
notify pgrst, 'reload schema';
