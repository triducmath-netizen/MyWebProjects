-- =====================================================================
-- Ngân hàng đề: giao bài ngay từ ngân hàng
--
--   * bank_quizzes() trả thêm usage / chapter / lesson_no để trang giáo viên nhóm đề
--     theo Khối → Chương → Bài và lọc theo loại đề (luyện tập / về nhà theo bài / ôn tập).
--   * assign_bank_quiz(): giáo viên giao MỘT đề luyện tập của ngân hàng cho một lớp mình dạy.
--     Máy chủ chép đề thành đề trực tuyến của lớp (giống đề tự soạn, đã giao ngay),
--     dùng chung hình với đề gốc. Bài hiện ở tab "Bài tập trực tuyến" để xem kết quả, thu hồi.
--     (Đề về nhà theo bài vẫn giao bằng assign_homework như cũ.)
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

drop function if exists public.bank_quizzes();
create function public.bank_quizzes()
returns table (id bigint, title text, grade smallint, topic text, level text, slug text,
               time_limit_min integer, published boolean, sort_order integer,
               question_count integer, attempt_count integer, submitted_count integer,
               usage text, chapter text, lesson_no smallint)
language sql stable security definer set search_path = '' as $$
  select z.id, z.title, z.grade, z.topic, z.level, z.slug, z.time_limit_min, z.published, z.sort_order,
         (select count(*)::int from public.quiz_questions q where q.quiz_id = z.id),
         (select count(*)::int from public.quiz_attempts a where a.quiz_id = z.id),
         (select count(*)::int from public.quiz_attempts a where a.quiz_id = z.id and a.submitted_at is not null),
         z.usage, z.chapter, z.lesson_no
  from public.quizzes z
  where z.class_id is null and public.is_staff()
  order by z.grade, z.topic, z.level, z.sort_order, z.id;
$$;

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
  return nid;
end $$;

revoke execute on function public.bank_quizzes(), public.assign_bank_quiz(bigint, bigint, timestamptz, integer)
  from public, anon;
grant execute on function public.bank_quizzes(), public.assign_bank_quiz(bigint, bigint, timestamptz, integer)
  to authenticated, service_role;

-- Báo cho máy chủ API nạp lại danh sách hàm mới.
notify pgrst, 'reload schema';
