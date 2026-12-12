-- =====================================================================
-- Đề luyện tập thầy cô đã giao cho lớp: ẩn khỏi tab "Luyện đề & bài trực tuyến"
-- của học sinh lớp đó (bài đã nằm ở tab "Bài giáo viên giao").
--
--   * assigned_practice_ids(p_student): các đề luyện tập (đề gốc trong ngân hàng) đã được
--     giao cho lớp của em (hoặc riêng em). Trang học sinh / phụ huynh bỏ các đề này khỏi
--     danh sách luyện đề, số đề theo chuyên đề và danh sách bài tự luyện đã làm.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

create or replace function public.assigned_practice_ids(p_student bigint)
returns table (quiz_id bigint, grade smallint, topic text, level text)
language sql stable security definer set search_path = '' as $$
  select distinct o.id, o.grade, o.topic, o.level
  from public.students s
  join public.quizzes z on z.class_id = s.class_id and z.homework_id is null and z.published
                       and z.source_quiz_id is not null and (z.student_id is null or z.student_id = s.id)
  join public.quizzes o on o.id = z.source_quiz_id and o.class_id is null and o.usage = 'practice'
  where s.id = p_student
    and (public.is_parent_of(p_student) or public.can_manage_class(s.class_id));
$$;

revoke execute on function public.assigned_practice_ids(bigint) from public, anon;
grant execute on function public.assigned_practice_ids(bigint) to authenticated, service_role;

-- Báo cho máy chủ API nạp lại danh sách hàm mới.
notify pgrst, 'reload schema';
