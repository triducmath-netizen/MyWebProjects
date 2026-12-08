-- =====================================================================
-- Báo cáo tuần: bảng điểm lớp, phiếu điểm từng học sinh, phân tích câu sai
--
--   * Nhãn cho từng câu hỏi trực tuyến (quiz_questions):
--       muc       — mức độ NB | TH | VD | VDC
--       dang      — dạng bài (vd "Tính tích phân bằng tính chất")
--       kien_thuc — kiến thức – kĩ năng (vd "Tính chất của tích phân")
--       nang_luc  — mã năng lực cốt lõi môn Toán (CT GDPT 2018):
--                   TD tư duy và lập luận toán học · MH mô hình hoá toán học ·
--                   GQ giải quyết vấn đề toán học · GT giao tiếp toán học ·
--                   CC sử dụng công cụ, phương tiện học toán
--     Bài về nhà chép từ ngân hàng đề dùng nhãn của đề gốc (cùng vị trí câu).
--   * Bài kiểm tra giấy (assessments): giáo viên khai báo danh sách câu (items) và
--     đánh dấu câu sai của từng em (results.wrong_items = chỉ số câu trong items).
--   * Bài trực tuyến giáo viên chấm tay (mode = 'manual'): giáo viên đánh dấu câu sai,
--     máy ghi điểm từng câu vào detail để phân tích như bài làm trực tuyến.
--   * class_week_report: giáo viên lớp / quản trị xem cả lớp trong một tuần (thứ Hai → Chủ nhật):
--     bài kiểm tra giấy, bài trực tuyến giáo viên giao, bài về nhà theo bài và bài tự luyện.
--     student_week_report: giáo viên, phụ huynh, chính học sinh xem phiếu của một em
--     (chỉ điểm của em + điểm trung bình lớp, không lộ điểm bạn khác).
--   * weekly_reports: lời nhận xét tuần của giáo viên cho từng em + thời điểm "Gửi phụ huynh".
--     Phụ huynh / học sinh chỉ thấy phiếu tuần khi giáo viên đã gửi.
-- Chạy sau 20261212000000_bank_assign.sql. File này không xóa dữ liệu; chạy lại nhiều lần cũng được.
-- =====================================================================

-- ---------- Cột mới ----------
alter table public.quiz_questions
  add column if not exists muc text,
  add column if not exists dang text,
  add column if not exists kien_thuc text,
  add column if not exists nang_luc text[];

alter table public.assessments add column if not exists items jsonb;
alter table public.results add column if not exists wrong_items jsonb;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'quiz_questions_muc_check') then
    alter table public.quiz_questions add constraint quiz_questions_muc_check
      check (muc is null or muc in ('NB', 'TH', 'VD', 'VDC'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'quiz_questions_nang_luc_check') then
    alter table public.quiz_questions add constraint quiz_questions_nang_luc_check
      check (nang_luc is null or nang_luc <@ array['TD', 'MH', 'GQ', 'GT', 'CC']);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'assessments_items_check') then
    alter table public.assessments add constraint assessments_items_check
      check (items is null or (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 100));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'results_wrong_items_check') then
    alter table public.results add constraint results_wrong_items_check
      check (wrong_items is null or jsonb_typeof(wrong_items) = 'array');
  end if;
end $$;

-- ---------- Nhận xét tuần + gửi phụ huynh ----------
create table if not exists public.weekly_reports (
  id          bigint generated always as identity primary key,
  student_id  bigint not null references public.students (id) on delete cascade,
  week_start  date not null check (extract(isodow from week_start) = 1),
  comment     text check (comment is null or length(comment) <= 4000),
  sent_at     timestamptz,
  sent_by     uuid references public.profiles (id) on delete set null,
  updated_at  timestamptz not null default now(),
  unique (student_id, week_start)
);
alter table public.weekly_reports enable row level security;
-- Chỉ đọc/ghi qua các hàm bên dưới.
revoke all on public.weekly_reports from public, anon, authenticated;

-- ---------- Bài về nhà chép đề: chép cả nhãn ----------
create or replace function public.homework_copy_quiz(p_homework bigint, p_source bigint, p_student bigint)
returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare h public.homework; src public.quizzes; nid bigint; qn bigint; q record;
begin
  select * into h from public.homework where id = p_homework;
  select * into src from public.quizzes where id = p_source;
  insert into public.quizzes (class_id, student_id, homework_id, source_quiz_id, title, description,
                              time_limit_min, due_at, show_key_after, published, created_by,
                              grade, topic, chapter, lesson_no, usage, sort_order)
  values (h.class_id, p_student, h.id, src.id, h.title, src.description,
          h.time_limit_min, h.due_at, 'submit', h.published, h.created_by,
          h.grade, h.lesson, h.chapter, h.lesson_no, 'homework', coalesce(src.sort_order, 0))
  returning id into nid;
  for q in select * from public.quiz_questions where quiz_id = src.id order by position, id loop
    insert into public.quiz_questions (quiz_id, position, kind, prompt, image_path, options, points,
                                       muc, dang, kien_thuc, nang_luc)
    values (nid, q.position, q.kind, q.prompt, q.image_path, q.options, q.points,
            q.muc, q.dang, q.kien_thuc, q.nang_luc)
    returning id into qn;
    insert into public.quiz_keys (question_id, answer, explanation, explanation_image_path)
    select qn, k.answer, k.explanation, k.explanation_image_path from public.quiz_keys k where k.question_id = q.id;
  end loop;
  return nid;
end $$;

-- ---------- Gắn nhãn câu hỏi ----------
-- p_tags: [{ "id": <id câu của p_quiz>, "position": n, "muc", "dang", "kien_thuc", "nang_luc": [..] }]
-- Đề là bản chép (bài về nhà) → ghi vào đề gốc theo vị trí câu (mọi em cùng đề gốc được dùng chung)
-- và vào chính bản chép. Trả về số câu đã ghi.
create or replace function public.set_question_tags(p_quiz bigint, p_tags jsonb) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare
  z public.quizzes; t jsonb; n int := 0; k int;
  v_muc text; v_dang text; v_kt text; v_nl text[];
begin
  select * into z from public.quizzes where id = p_quiz;
  if z.id is null then raise exception 'Không tìm thấy đề'; end if;
  if not public.can_manage_quiz(z.id) then raise exception 'Bạn không có quyền gắn nhãn đề này'; end if;
  if z.source_quiz_id is not null and not public.can_manage_quiz(z.source_quiz_id) then
    raise exception 'Bạn không có quyền gắn nhãn đề gốc';
  end if;
  if jsonb_typeof(p_tags) is distinct from 'array' then raise exception 'Nhãn không hợp lệ'; end if;
  for t in select * from jsonb_array_elements(p_tags) loop
    v_muc := nullif(trim(coalesce(t ->> 'muc', '')), '');
    v_dang := nullif(trim(coalesce(t ->> 'dang', '')), '');
    v_kt := nullif(trim(coalesce(t ->> 'kien_thuc', '')), '');
    v_nl := case when jsonb_typeof(t -> 'nang_luc') = 'array'
                 then array(select distinct x from jsonb_array_elements_text(t -> 'nang_luc') x order by x) end;
    if v_nl = '{}' then v_nl := null; end if;
    if length(v_dang) > 300 or length(v_kt) > 300 then raise exception 'Nhãn quá dài (tối đa 300 kí tự)'; end if;
    update public.quiz_questions q
       set muc = v_muc, dang = v_dang, kien_thuc = v_kt, nang_luc = v_nl
     where q.quiz_id = z.id and q.id = (t ->> 'id')::bigint;
    get diagnostics k = row_count;
    n := n + k;
    if z.source_quiz_id is not null and t ? 'position' then
      update public.quiz_questions q
         set muc = v_muc, dang = v_dang, kien_thuc = v_kt, nang_luc = v_nl
       where q.quiz_id = z.source_quiz_id and q.position = (t ->> 'position')::int;
      -- Các bản chép khác của cùng đề gốc (bạn khác nhận cùng đề) dùng chung nhãn.
      update public.quiz_questions q
         set muc = v_muc, dang = v_dang, kien_thuc = v_kt, nang_luc = v_nl
        from public.quizzes c
       where c.source_quiz_id = z.source_quiz_id and q.quiz_id = c.id and c.id <> z.id
         and q.position = (t ->> 'position')::int and public.can_manage_quiz(c.id);
    end if;
  end loop;
  return n;
end $$;

-- ---------- Bài trực tuyến chấm tay: đánh dấu câu sai ----------
-- p_wrong: id các câu em làm sai (được 0 điểm); câu còn lại tính đủ điểm. Chỉ ghi chi tiết
-- để phân tích; điểm giáo viên đã nhập giữ nguyên.
create or replace function public.set_manual_wrong(p_attempt bigint, p_wrong bigint[]) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare a public.quiz_attempts; d jsonb;
begin
  select * into a from public.quiz_attempts where id = p_attempt;
  if a.id is null then raise exception 'Không tìm thấy bài làm'; end if;
  if not public.can_manage_quiz(a.quiz_id) then raise exception 'Bạn không có quyền sửa bài làm này'; end if;
  if a.mode <> 'manual' then raise exception 'Chỉ đánh dấu câu sai cho bài giáo viên chấm tay'; end if;
  select coalesce(jsonb_object_agg(q.id::text, case when q.id = any (coalesce(p_wrong, '{}')) then 0 else q.points end), '{}')
    into d from public.quiz_questions q where q.quiz_id = a.quiz_id;
  update public.quiz_attempts set detail = d where id = a.id;
end $$;

-- ---------- Dữ liệu báo cáo tuần ----------
-- p_student null: cả lớp. p_full: người xem là giáo viên quản lí lớp (thấy chi tiết câu
-- ngay cả khi đề chỉ hiện đáp án sau hạn nộp).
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
   where i.kind in ('online', 'homework');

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

create or replace function public.class_week_report(p_class bigint, p_week date) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.can_manage_class(p_class) then raise exception 'Bạn không có quyền xem lớp này'; end if;
  return public.week_report_internal(p_class, p_week, null, true);
end $$;

create or replace function public.student_week_report(p_student bigint, p_week date) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare cls bigint; w0 date := date_trunc('week', p_week)::date; mgr boolean;
begin
  if not public.can_view_student(p_student) then raise exception 'Bạn không có quyền xem học sinh này'; end if;
  select class_id into cls from public.students where id = p_student;
  mgr := cls is not null and public.can_manage_class(cls);
  -- Phụ huynh / học sinh: chỉ khi giáo viên đã gửi phiếu tuần này.
  if cls is null or (not mgr and not exists (select 1 from public.weekly_reports w
                     where w.student_id = p_student and w.week_start = w0 and w.sent_at is not null)) then
    return jsonb_build_object('week_start', w0, 'week_end', w0 + 6, 'not_sent', cls is not null,
      'class', null, 'students', '[]'::jsonb, 'items', '[]'::jsonb, 'scores', '[]'::jsonb, 'practice', '[]'::jsonb,
      'analysis', '{}'::jsonb, 'reports', '[]'::jsonb, 'full', false);
  end if;
  return public.week_report_internal(cls, p_week, p_student, mgr);
end $$;

-- Các tuần đã gửi phiếu của một em (để phụ huynh chọn tuần).
create or replace function public.student_sent_weeks(p_student bigint) returns setof date
language sql stable security definer set search_path = '' as $$
  select w.week_start from public.weekly_reports w
   where w.student_id = p_student and w.sent_at is not null and public.can_view_student(p_student)
   order by w.week_start desc;
$$;

-- Giáo viên lưu nhận xét tuần (p_items: [{student_id, comment}]) và gửi / thu hồi phiếu.
-- p_send: true = gửi phụ huynh, false = thu hồi, null = giữ nguyên trạng thái gửi. Trả về số em đã ghi.
create or replace function public.save_week_reports(p_class bigint, p_week date, p_items jsonb, p_send boolean default null)
returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare w0 date := date_trunc('week', p_week)::date; t jsonb; sid bigint; n int := 0;
begin
  if not public.can_manage_class(p_class) then raise exception 'Bạn không có quyền với lớp này'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'Dữ liệu không hợp lệ'; end if;
  for t in select * from jsonb_array_elements(p_items) loop
    sid := (t ->> 'student_id')::bigint;
    if not exists (select 1 from public.students s where s.id = sid and s.class_id = p_class) then
      raise exception 'Học sinh % không thuộc lớp này', sid;
    end if;
    insert into public.weekly_reports as w (student_id, week_start, comment, sent_at, sent_by, updated_at)
    values (sid, w0, nullif(trim(coalesce(t ->> 'comment', '')), ''),
            case when p_send then now() end, case when p_send then auth.uid() end, now())
    on conflict (student_id, week_start) do update
      set comment = case when t ? 'comment' then excluded.comment else w.comment end,
          sent_at = case when p_send is null then w.sent_at when p_send then now() end,
          sent_by = case when p_send is null then w.sent_by when p_send then auth.uid() end,
          updated_at = now();
    n := n + 1;
  end loop;
  return n;
end $$;

revoke execute on function public.week_report_internal(bigint, date, bigint, boolean) from public, anon, authenticated;
revoke execute on function public.class_week_report(bigint, date) from public, anon;
revoke execute on function public.student_week_report(bigint, date) from public, anon;
revoke execute on function public.set_question_tags(bigint, jsonb) from public, anon;
revoke execute on function public.set_manual_wrong(bigint, bigint[]) from public, anon;
revoke execute on function public.student_sent_weeks(bigint) from public, anon;
revoke execute on function public.save_week_reports(bigint, date, jsonb, boolean) from public, anon;
grant execute on function public.student_sent_weeks(bigint) to authenticated;
grant execute on function public.save_week_reports(bigint, date, jsonb, boolean) to authenticated;
grant execute on function public.class_week_report(bigint, date) to authenticated;
grant execute on function public.student_week_report(bigint, date) to authenticated;
grant execute on function public.set_question_tags(bigint, jsonb) to authenticated;
grant execute on function public.set_manual_wrong(bigint, bigint[]) to authenticated;
