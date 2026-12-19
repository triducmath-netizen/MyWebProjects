-- =====================================================================
-- Hỏi đáp: giáo viên sửa / xóa câu trả lời đã gửi
--   * Giáo viên đang phụ trách câu hỏi (hoặc quản trị) sửa được lời nhắn của phía giáo viên:
--     sửa chữ, bỏ bớt file, thêm file mới (đã tải lên qa/<id>/).
--   * Xóa hẳn một câu trả lời; trạng thái câu hỏi tính lại theo lời nhắn cuối còn lại.
--   * Hai hàm trả về đường dẫn file đã gỡ để trang web xóa khỏi kho.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

alter table public.qa_messages add column if not exists edited_at timestamptz;

-- Quyền sửa / xóa một lời nhắn: lời nhắn của phía giáo viên, người sửa là giáo viên phụ trách câu hỏi hoặc quản trị.
create or replace function public.can_edit_qa_message(p_msg bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.qa_messages m
    where m.id = p_msg and m.from_teacher and public.is_staff() and public.can_post_qa(m.thread_id)
  );
$$;

create or replace function public.qa_edit_message(
  p_msg bigint, p_body text, p_add_paths text[] default '{}', p_remove_paths text[] default '{}')
returns text[]
language plpgsql volatile security definer set search_path = '' as $$
declare v_thread bigint; v_removed text[]; v_left int; p text;
begin
  if not public.can_edit_qa_message(p_msg) then raise exception 'Không có quyền sửa lời nhắn này'; end if;
  select thread_id into v_thread from public.qa_messages where id = p_msg;
  p_body := coalesce(trim(p_body), '');
  p_add_paths := coalesce(p_add_paths, '{}');
  p_remove_paths := coalesce(p_remove_paths, '{}');
  if length(p_body) > 4000 then raise exception 'Lời nhắn dài quá 4000 kí tự'; end if;
  foreach p in array p_add_paths loop
    if public.storage_qa_thread(p) is distinct from v_thread then raise exception 'Đường dẫn file không hợp lệ'; end if;
  end loop;

  with d as (
    delete from public.qa_files where message_id = p_msg and path = any(p_remove_paths) returning path
  ) select coalesce(array_agg(path), '{}') into v_removed from d;
  insert into public.qa_files (message_id, path) select p_msg, x from unnest(p_add_paths) x;

  select count(*) into v_left from public.qa_files where message_id = p_msg;
  if v_left > 10 then raise exception 'Mỗi lời nhắn tối đa 10 file'; end if;
  if p_body = '' and v_left = 0 then raise exception 'Câu trả lời trống. Muốn bỏ hẳn thì bấm "Xóa".'; end if;

  update public.qa_messages set body = p_body, edited_at = now() where id = p_msg;
  -- Học sinh thấy dấu "mới" để xem lại câu trả lời đã sửa.
  update public.qa_threads set student_unread = true where id = v_thread;
  return v_removed;
end $$;

create or replace function public.qa_delete_message(p_msg bigint) returns text[]
language plpgsql volatile security definer set search_path = '' as $$
declare v_thread bigint; v_paths text[]; v_last_teacher boolean;
begin
  if not public.can_edit_qa_message(p_msg) then raise exception 'Không có quyền xóa lời nhắn này'; end if;
  select thread_id into v_thread from public.qa_messages where id = p_msg;
  select coalesce(array_agg(path), '{}') into v_paths from public.qa_files where message_id = p_msg;
  delete from public.qa_messages where id = p_msg;  -- qa_files xóa theo (on delete cascade)

  -- Tính lại trạng thái theo lời nhắn cuối còn lại.
  select from_teacher into v_last_teacher from public.qa_messages where thread_id = v_thread order by id desc limit 1;
  update public.qa_threads set
    status = case when coalesce(v_last_teacher, false) then 'answered' else 'waiting' end,
    student_unread = case when coalesce(v_last_teacher, false) then student_unread else false end
  where id = v_thread;
  return v_paths;
end $$;

revoke execute on function public.can_edit_qa_message(bigint),
  public.qa_edit_message(bigint, text, text[], text[]), public.qa_delete_message(bigint) from public, anon;
grant execute on function public.can_edit_qa_message(bigint),
  public.qa_edit_message(bigint, text, text[], text[]), public.qa_delete_message(bigint) to authenticated, service_role;

notify pgrst, 'reload schema';
