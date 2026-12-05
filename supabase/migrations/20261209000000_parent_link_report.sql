-- =====================================================================
-- Phụ huynh xem những tài khoản nào đang liên kết với con mình
--   * Để phát hiện người lạ liên kết nhầm/giả mạo; khi đó phụ huynh báo
--     giáo viên, và chỉ quản trị viên gỡ được liên kết (unlink_parent đã giới hạn
--     cho quản trị viên ở 20261127000000_admin_only_unlink.sql).
--   * Chỉ trả về họ tên, tên đăng nhập đã che bớt (số điện thoại / email) và ngày liên kết.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

create or replace function public.mask_login(p_email text) returns text
language sql immutable set search_path = '' as $$
  select case
    when p_email is null then null
    -- Số điện thoại (email nội bộ): 0912***678
    when p_email like '%@ph.triducmath.vn' then
      left(split_part(p_email, '@', 1), 4) || '***' || right(split_part(p_email, '@', 1), 3)
    -- Email thật: ng***@gmail.com
    else left(split_part(p_email, '@', 1), 2) || '***@' || split_part(p_email, '@', 2)
  end;
$$;

-- Học sinh (tài khoản của chính em) hoặc phụ huynh đã liên kết với em được xem.
create or replace function public.child_linked_accounts(p_student bigint)
returns table (full_name text, login text, linked_at timestamptz, is_me boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_parent_of(p_student) then
    raise exception 'Không có quyền';
  end if;
  return query
    select p.full_name::text, public.mask_login(p.email::text), l.created_at, l.parent_id = (select auth.uid())
    from public.parent_links l
    join public.profiles p on p.id = l.parent_id
    where l.student_id = p_student
    order by l.created_at;
end $$;

revoke execute on function public.mask_login(text), public.child_linked_accounts(bigint) from public, anon;
grant execute on function public.child_linked_accounts(bigint) to authenticated, service_role;
grant execute on function public.mask_login(text) to service_role;

notify pgrst, 'reload schema';
