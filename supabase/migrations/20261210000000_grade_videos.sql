-- =====================================================================
-- Video bài giảng theo khối lớp
--   * Giáo viên / quản trị thêm video (link YouTube) cho một khối lớp 6–12,
--     xếp theo chuyên đề.
--   * Chỉ học sinh thuộc khối đó (và phụ huynh đã liên kết với các em) mới thấy
--     danh sách video của khối. Học sinh lớp 11 không thấy video lớp 12.
--   * Ghi lại video em đã mở xem → trang học sinh báo "video mới" cho video em chưa xem.
-- Nên đặt video trên YouTube ở chế độ "Không công khai" (unlisted): chỉ ai có link mới xem được,
-- và link chỉ hiện cho học sinh đúng khối.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

create table if not exists public.lesson_videos (
  id          bigint generated always as identity primary key,
  grade       smallint not null check (grade between 6 and 12),
  topic       text not null check (length(trim(topic)) > 0),
  title       text not null check (length(trim(title)) > 0),
  description text,
  youtube_id  text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  published   boolean not null default true,
  sort_order  integer not null default 0,
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists lesson_videos_grade_idx on public.lesson_videos (grade, topic, sort_order);

create table if not exists public.lesson_video_views (
  video_id  bigint not null references public.lesson_videos(id) on delete cascade,
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (video_id, user_id)
);

-- Các khối lớp người đang đăng nhập được xem: khối của chính em (tài khoản học sinh)
-- hoặc khối của các con đã liên kết (tài khoản phụ huynh).
create or replace function public.my_video_grades() returns setof smallint
language sql stable security definer set search_path = '' as $$
  select distinct c.grade from public.students s
  join public.classes c on c.id = s.class_id
  where s.parent_id = (select auth.uid()) or public.is_linked_parent(s.id);
$$;
revoke execute on function public.my_video_grades() from public, anon;
grant execute on function public.my_video_grades() to authenticated, service_role;

alter table public.lesson_videos enable row level security;
alter table public.lesson_video_views enable row level security;

drop policy if exists "lv_select" on public.lesson_videos;
create policy "lv_select" on public.lesson_videos for select to authenticated
  using (public.is_staff()
         or (published and grade in (select public.my_video_grades())));

drop policy if exists "lv_write" on public.lesson_videos;
create policy "lv_write" on public.lesson_videos for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Mỗi người chỉ ghi / xem dấu "đã xem" của chính mình; giáo viên xem được tất cả.
drop policy if exists "lvv_select" on public.lesson_video_views;
create policy "lvv_select" on public.lesson_video_views for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

drop policy if exists "lvv_insert" on public.lesson_video_views;
create policy "lvv_insert" on public.lesson_video_views for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.lesson_videos v where v.id = video_id));

grant select, insert, update, delete on public.lesson_videos to authenticated;
grant select, insert on public.lesson_video_views to authenticated;
grant all on public.lesson_videos, public.lesson_video_views to service_role;

notify pgrst, 'reload schema';
