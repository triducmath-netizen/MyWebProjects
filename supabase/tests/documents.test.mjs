// Kiểm thử: tài liệu công khai — khách xem được tài liệu đang hiện, chỉ giáo viên được đăng/sửa.
//   npm i --no-save @electric-sql/pglite@0.2.17 && node supabase/tests/documents.test.mjs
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

const ins = `insert into public.documents (grade, category, title, file_path, file_size, published) values (9, 'Đề thi', $1, $2, 100, $3) returning id`;
await expect('GV đăng tài liệu', () => as('t', ins, ['A', 'lop-9/a.pdf', true]), rows(1));
await expect('GV đăng tài liệu ẩn', () => as('t', ins, ['B', 'lop-9/b.pdf', false]), rows(1));
await expect('File không phải PDF bị chặn', () => as('t', ins, ['C', 'lop-9/c.exe', true]), errRes);
await expect('Học sinh không đăng được', () => as('s12', ins, ['D', 'lop-9/d.pdf', true]), errRes);
await expect('Khách không đăng được', () => as(null, ins, ['E', 'lop-9/e.pdf', true]), errRes);
await expect('Khách chỉ thấy tài liệu đang hiện', () => as(null, 'select title from public.documents'), rows(1));
await expect('Học sinh chỉ thấy tài liệu đang hiện', () => as('s12', 'select title from public.documents'), rows(1));
await expect('GV thấy cả tài liệu ẩn', () => as('t', 'select title from public.documents'), rows(2));
await expect('Học sinh không sửa được', () => as('s12', `update public.documents set title = 'x'`), blocked);
await expect('Khách không xóa được', () => as(null, 'delete from public.documents'), blocked);

const up = `insert into storage.objects (bucket_id, name) values ('tai-lieu', $1)`;
await db.exec('grant select, insert, update, delete on storage.objects to anon, authenticated;');
await expect('GV tải file lên kho', () => as('t', up, ['lop-9/a.pdf']), (r, e) => !e);
await expect('Học sinh không tải file lên được', () => as('s12', up, ['lop-9/x.pdf']), errRes);
await expect('Khách không tải file lên được', () => as(null, up, ['lop-9/y.pdf']), errRes);

console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
