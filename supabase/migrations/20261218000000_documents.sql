-- =====================================================================
-- Tài liệu công khai (trang /tai-lieu/)
--   * Giáo viên / quản trị tải file PDF lên, chọn khối lớp 6–12 và loại tài liệu.
--   * Ai cũng xem và tải được (không cần đăng nhập). Tài liệu "Ẩn" thì không hiện trên trang.
--   * File nằm ở kho công khai riêng "tai-lieu" (tách khỏi kho riêng tư "tdm" chứa đề/bài làm).
--     Kho công khai: ai đã biết đường link thì vẫn mở được file kể cả khi tài liệu đang Ẩn —
--     muốn gỡ hẳn thì bấm Xóa.
-- File này không xóa dữ liệu nào; chạy lại nhiều lần cũng được.
-- =====================================================================

create table if not exists public.documents (
  id          bigint generated always as identity primary key,
  grade       smallint not null check (grade between 6 and 12),
  category    text not null check (length(trim(category)) > 0),
  title       text not null check (length(trim(title)) > 0),
  description text,
  file_path   text not null unique check (file_path ~ '^[A-Za-z0-9/_-]+\.pdf$'),
  file_size   bigint not null check (file_size > 0),
  published   boolean not null default true,
  sort_order  integer not null default 0,
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists documents_grade_idx on public.documents (grade, category, sort_order);

alter table public.documents enable row level security;

drop policy if exists "doc_public" on public.documents;
create policy "doc_public" on public.documents for select to anon
  using (published);

drop policy if exists "doc_select" on public.documents;
create policy "doc_select" on public.documents for select to authenticated
  using (published or public.is_staff());

drop policy if exists "doc_write" on public.documents;
create policy "doc_write" on public.documents for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

grant select on public.documents to anon;
grant select, insert, update, delete on public.documents to authenticated;
grant all on public.documents to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tai-lieu', 'tai-lieu', true, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "tai_lieu_staff" on storage.objects;
create policy "tai_lieu_staff" on storage.objects for all to authenticated
  using (bucket_id = 'tai-lieu' and public.is_staff())
  with check (bucket_id = 'tai-lieu' and public.is_staff());

notify pgrst, 'reload schema';
