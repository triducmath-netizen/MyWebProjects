-- =====================================================================
-- Phụ huynh đã liên kết (parent_links) xem DANH SÁCH đề của con để biết bài nào chưa làm.
--   * Chính sách quizzes_select chỉ cho tài khoản của chính học sinh thấy đề chưa làm;
--     phụ huynh liên kết bằng mã chỉ thấy đề con đã nộp. Hàm này trả thêm:
--       - đề của lớp / bài về nhà riêng của con (đã phát hành),
--       - đề luyện tập theo chuyên đề của khối lớp con (đã phát hành).
--   * Chỉ là thông tin của đề (tên, số câu, hạn nộp...); câu hỏi và lời giải nằm ở
--     quiz_questions / quiz_keys, vẫn khóa như cũ.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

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
        (z.class_id is not null and (z.student_id = s.id or (z.student_id is null and z.class_id = s.class_id)))
        or (z.class_id is null and z.usage = 'practice' and z.grade = g)
      );
end $$;

revoke execute on function public.child_quiz_list(bigint) from public, anon;
grant execute on function public.child_quiz_list(bigint) to authenticated, service_role;

notify pgrst, 'reload schema';
