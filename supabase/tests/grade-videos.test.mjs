// Kiểm thử: video bài giảng theo khối lớp — học sinh chỉ thấy video của khối mình.
//   npm i --no-save @electric-sql/pglite@0.2.17 && node supabase/tests/grade-videos.test.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MIG = process.env.MIG_DIR || fileURLToPath(new URL('../migrations', import.meta.url));
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key, email text, raw_app_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, storage to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant execute on function storage.foldername(text) to authenticated;
`);
for (const f of readdirSync(MIG).sort()) {
  try { await db.exec(readFileSync(`${MIG}/${f}`, 'utf8')); }
  catch (e) { console.error('MIGRATION FAIL', f, e.message); process.exit(1); }
}
console.log('migrations OK');

// Lớp 12A (s12), lớp 11A (s11); phụ huynh p liên kết với em lớp 11; giáo viên t; người lạ x (chưa gắn học sinh).
const U = { t: '00000000-0000-0000-0000-0000000000b1', s12: '00000000-0000-0000-0000-0000000000c1',
  s11: '00000000-0000-0000-0000-0000000000c2', p: '00000000-0000-0000-0000-0000000000d1',
  x: '00000000-0000-0000-0000-0000000000e1' };
await db.exec(`
  insert into auth.users (id, email, raw_app_meta_data) values
   ('${U.t}', 't@x', '{"role":"teacher"}'), ('${U.s12}', 's12@x', '{}'), ('${U.s11}', 's11@x', '{}'),
   ('${U.p}', 'p@x', '{}'), ('${U.x}', 'x@x', '{}');
  insert into public.classes (name, grade) values ('12A', 12), ('11A', 11);
  insert into public.students (code, full_name, class_id, parent_id) values
   ('HS1', 'Em 12', 1, '${U.s12}'), ('HS2', 'Em 11', 2, '${U.s11}');
  insert into public.parent_links (student_id, parent_id) values (2, '${U.p}');
`);

async function as(who, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${who ? U[who] : ''}', false);`);
  await db.exec(who ? 'set role authenticated' : 'set role anon');
  try { return await db.query(sql, params); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
}
let pass = 0, fail = 0;
async function expect(name, fn, check) {
  let res, err;
  try { res = await fn(); } catch (e) { err = e; }
  const ok = check(res, err);
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  → ' + (err ? err.message : JSON.stringify(res?.rows ?? res))}`);
}
const rows = (n) => (r, e) => !e && (r.rows.length || r.affectedRows || 0) === n;
const errRes = (r, e) => !!e;
const blocked = (r, e) => !!e || (r.rows.length || r.affectedRows || 0) === 0;

const ins = `insert into public.lesson_videos (grade, topic, title, youtube_id, published) values ($1, $2, $3, $4, $5) returning id`;
await expect('GV thêm video lớp 12', () => as('t', ins, [12, 'Ứng dụng đạo hàm', 'Đơn điệu', 'V3jJlKeBdNY', true]), rows(1));
await expect('GV thêm video lớp 11', () => as('t', ins, [11, 'Lượng giác', 'Cung và góc', 'abcdefghijk', true]), rows(1));
await expect('GV thêm video lớp 12 (ẩn)', () => as('t', ins, [12, 'Nguyên hàm', 'Bản nháp', 'abcdefghij0', false]), rows(1));
await expect('Link YouTube sai bị chặn', () => as('t', ins, [12, 'X', 'Y', 'sai', true]), errRes);
await expect('HS không tự thêm video', () => as('s12', ins, [12, 'X', 'Y', 'abcdefghij1', true]), errRes);

await expect('HS lớp 12 chỉ thấy 1 video lớp 12 đã hiện', () => as('s12', 'select grade, title from public.lesson_videos'),
  (r, e) => !e && r.rows.length === 1 && r.rows[0].grade === 12 && r.rows[0].title === 'Đơn điệu');
await expect('HS lớp 11 chỉ thấy video lớp 11', () => as('s11', 'select grade from public.lesson_videos'),
  (r, e) => !e && r.rows.length === 1 && r.rows[0].grade === 11);
await expect('Phụ huynh liên kết em lớp 11 thấy video lớp 11', () => as('p', 'select grade from public.lesson_videos'),
  (r, e) => !e && r.rows.length === 1 && r.rows[0].grade === 11);
await expect('Tài khoản chưa gắn học sinh không thấy gì', () => as('x', 'select id from public.lesson_videos'), rows(0));
await expect('Khách (anon) không đọc được', () => as(null, 'select id from public.lesson_videos'), (r, e) => !!e || r.rows.length === 0);
await expect('GV thấy cả 3 video', () => as('t', 'select id from public.lesson_videos'), rows(3));
await expect('HS không sửa được video', () => as('s12', `update public.lesson_videos set title = 'x'`), blocked);
await expect('HS không xóa được video', () => as('s12', 'delete from public.lesson_videos'), blocked);

await expect('HS 12 đánh dấu đã xem video 1', () => as('s12', 'insert into public.lesson_video_views (video_id) values (1)'), rows(1));
await expect('HS 12 không đánh dấu hộ người khác', () => as('s12', `insert into public.lesson_video_views (video_id, user_id) values (1, '${U.s11}')`), errRes);
await expect('HS 12 không đánh dấu video lớp 11 (không thấy)', () => as('s12', 'insert into public.lesson_video_views (video_id) values (2)'), errRes);
await expect('HS 11 không thấy dấu đã xem của HS 12', () => as('s11', 'select * from public.lesson_video_views'), rows(0));
await expect('GV thấy dấu đã xem', () => as('t', 'select * from public.lesson_video_views'), rows(1));
await expect('GV xóa video → xóa luôn dấu đã xem', async () => { await as('t', 'delete from public.lesson_videos where id = 1'); return db.query('select * from public.lesson_video_views'); }, rows(0));

console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
