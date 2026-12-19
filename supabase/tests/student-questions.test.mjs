// Kiểm thử: hỏi đáp — học sinh hỏi bài, giáo viên trả lời, ai xem được gì.
//   npm i --no-save @electric-sql/pglite@0.2.17 && node supabase/tests/student-questions.test.mjs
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

// HS a (lớp 12A, GV t phụ trách), HS b (lớp 11A); PH p liên kết với HS a; GV t2 khác; quản trị ad; người lạ x.
const U = { t: '00000000-0000-0000-0000-0000000000b1', t2: '00000000-0000-0000-0000-0000000000b2',
  ad: '00000000-0000-0000-0000-0000000000a1', a: '00000000-0000-0000-0000-0000000000c1',
  b: '00000000-0000-0000-0000-0000000000c2', p: '00000000-0000-0000-0000-0000000000d1',
  x: '00000000-0000-0000-0000-0000000000e1' };
await db.exec(`
  insert into auth.users (id, email, raw_app_meta_data) values
   ('${U.t}', 't@x', '{"role":"teacher","full_name":"Thầy Tân"}'), ('${U.t2}', 't2@x', '{"role":"teacher","full_name":"Cô Hoa"}'),
   ('${U.ad}', 'ad@x', '{"role":"admin","full_name":"Thầy Đức"}'),
   ('${U.a}', 'a@x', '{}'), ('${U.b}', 'b@x', '{}'), ('${U.p}', 'p@x', '{}'), ('${U.x}', 'x@x', '{}');
  insert into public.classes (name, grade) values ('12A', 12), ('11A', 11);
  insert into public.teacher_classes (teacher_id, class_id) values ('${U.t}', 1);
  insert into public.students (code, full_name, class_id, parent_id) values
   ('HS1', 'Em An', 1, '${U.a}'), ('HS2', 'Em Bình', 2, '${U.b}');
  insert into public.parent_links (student_id, parent_id) values (1, '${U.p}');
  grant select, insert, delete on storage.objects to authenticated;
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

await expect('HS An thấy 3 giáo viên, GV lớp mình đứng đầu', () => as('a', 'select * from public.qa_teachers(1)'),
  (r, e) => !e && r.rows.length === 3 && r.rows[0].full_name === 'Thầy Tân' && r.rows[0].teaches_class === true);
await expect('HS Bình không lấy danh sách hộ HS An', () => as('b', 'select * from public.qa_teachers(1)'), rows(0));
await expect('Người lạ không lấy được danh sách giáo viên', () => as('x', 'select * from public.qa_teachers(1)'), rows(0));

await expect('HS An hỏi Cô Hoa (GV khác lớp)', () => as('a', `select public.qa_ask(1, '${U.t2}', 'Bài 5 trang 30') as id`),
  (r, e) => !e && Number(r.rows[0].id) === 1);
await expect('HS An không hỏi hộ HS Bình', () => as('a', `select public.qa_ask(2, '${U.t}', 'x')`), errRes);
await expect('Phụ huynh không gửi câu hỏi', () => as('p', `select public.qa_ask(1, '${U.t}', 'x')`), errRes);
await expect('Không hỏi được tài khoản không phải giáo viên', () => as('a', `select public.qa_ask(1, '${U.p}', 'x')`), errRes);
await expect('Tiêu đề trống bị chặn', () => as('a', `select public.qa_ask(1, '${U.t}', '  ')`), errRes);

await expect('HS An tải ảnh đề vào qa/1/', () => as('a', `insert into storage.objects (bucket_id, name) values ('tdm', 'qa/1/de.jpg')`), rows(1));
await expect('HS Bình không tải vào câu hỏi của HS An', () => as('b', `insert into storage.objects (bucket_id, name) values ('tdm', 'qa/1/z.jpg')`), errRes);
await expect('HS An gửi lời nhắn kèm ảnh', () => as('a', `select public.qa_post(1, 'Em không biết bắt đầu từ đâu', array['qa/1/de.jpg'])`), rows(1));
await expect('Đường dẫn file của câu khác bị chặn', () => as('a', `select public.qa_post(1, 'x', array['qa/2/de.jpg'])`), errRes);
await expect('Lời nhắn trống, không file bị chặn', () => as('a', `select public.qa_post(1, '  ')`), errRes);
await expect('Không ghi trực tiếp vào bảng lời nhắn', () => as('a', `insert into public.qa_messages (thread_id, from_teacher, body) values (1, true, 'giả GV')`), errRes);
await expect('Không tự sửa trạng thái câu hỏi', () => as('a', `update public.qa_threads set status = 'answered'`), errRes);

await expect('Cô Hoa thấy câu hỏi, có dấu "mới"', () => as('t2', 'select teacher_unread, student_name, class_name from public.qa_threads'),
  (r, e) => !e && r.rows.length === 1 && r.rows[0].teacher_unread === true && r.rows[0].student_name === 'Em An' && r.rows[0].class_name === '12A');
await expect('Thầy Tân (không được hỏi) không thấy', () => as('t', 'select id from public.qa_threads'), rows(0));
await expect('Thầy Tân không trả lời được', () => as('t', `select public.qa_post(1, 'x')`), errRes);
await expect('Quản trị thấy tất cả', () => as('ad', 'select id from public.qa_threads'), rows(1));
await expect('Phụ huynh liên kết thấy câu hỏi và lời nhắn', () => as('p', 'select m.body from public.qa_messages m'), rows(1));
await expect('Phụ huynh không gửi lời nhắn', () => as('p', `select public.qa_post(1, 'x')`), errRes);
await expect('HS Bình không thấy câu hỏi của HS An', () => as('b', 'select id from public.qa_threads'), rows(0));
await expect('HS Bình không xem được ảnh đề', () => as('b', `select name from storage.objects where name like 'qa/%'`), rows(0));
await expect('Cô Hoa xem được ảnh đề', () => as('t2', `select name from storage.objects where name like 'qa/%'`), rows(1));
await expect('Người lạ không xem được file', () => as('x', `select name from storage.objects where name like 'qa/%'`), rows(0));

await expect('Cô Hoa mở → hết dấu "mới"', async () => { await as('t2', 'select public.qa_mark_read(1)'); return as('t2', 'select teacher_unread from public.qa_threads'); },
  (r, e) => !e && r.rows[0].teacher_unread === false);
await expect('Cô Hoa tải ảnh lời giải và trả lời', async () => {
  await as('t2', `insert into storage.objects (bucket_id, name) values ('tdm', 'qa/1/giai.pdf')`);
  return as('t2', `select public.qa_post(1, 'Em xem lời giải nhé', array['qa/1/giai.pdf'])`); }, rows(1));
await expect('Trả lời → trạng thái "đã trả lời", HS có dấu "mới"', () => as('a', 'select status, student_unread from public.qa_threads'),
  (r, e) => !e && r.rows[0].status === 'answered' && r.rows[0].student_unread === true);
await expect('Lời nhắn của GV ghi đúng tên, đúng phía', () => as('a', 'select from_teacher, author_name from public.qa_messages order by id'),
  (r, e) => !e && r.rows.length === 2 && r.rows[0].from_teacher === false && r.rows[1].from_teacher === true && r.rows[1].author_name === 'Cô Hoa');
await expect('HS xem được 2 file', () => as('a', 'select path from public.qa_files'), rows(2));
await expect('Phụ huynh mở không xóa dấu "mới" của HS', async () => { await as('p', 'select public.qa_mark_read(1)'); return as('a', 'select student_unread from public.qa_threads'); },
  (r, e) => !e && r.rows[0].student_unread === true);
await expect('HS hỏi tiếp → lại "chờ trả lời"', async () => { await as('a', `select public.qa_post(1, 'Em chưa hiểu bước 2')`); return as('a', 'select status from public.qa_threads'); },
  (r, e) => !e && r.rows[0].status === 'waiting');
await expect('Không xóa được file đã gửi', () => as('a', `delete from storage.objects where name = 'qa/1/de.jpg'`), blocked);
await expect('HS không xóa câu hỏi đã được trả lời', () => as('a', 'delete from public.qa_threads where id = 1'), blocked);

await expect('Cô Hoa chuyển câu hỏi cho Thầy Tân', async () => { await as('t2', `select public.qa_forward(1, '${U.t}')`); return as('t', 'select teacher_name, teacher_unread from public.qa_threads'); },
  (r, e) => !e && r.rows.length === 1 && r.rows[0].teacher_name === 'Thầy Tân' && r.rows[0].teacher_unread === true);
await expect('Sau khi chuyển, Cô Hoa không còn thấy', () => as('t2', 'select id from public.qa_threads'), rows(0));
await expect('HS không dùng được hàm chuyển', () => as('a', `select public.qa_forward(1, '${U.t2}')`), errRes);

// ---------- Sửa / xóa câu trả lời (20261219000000_qa_edit_answers.sql) ----------
// Lúc này câu hỏi 1 thuộc Thầy Tân; lời nhắn: 1 (HS), 2 (Cô Hoa trả lời, giai.pdf), 3 (HS hỏi tiếp).
await expect('Thầy Tân trả lời thêm', () => as('t', `select public.qa_post(1, 'Bước 2 dùng hằng đẳng thức')`), rows(1));
await expect('Cô Hoa (đã chuyển đi) không sửa được', () => as('t2', `select public.qa_edit_message(2, 'x')`), errRes);
await expect('HS không sửa được câu trả lời', () => as('a', `select public.qa_edit_message(2, 'x')`), errRes);
await expect('HS không dùng hàm sửa cho lời nhắn của mình', () => as('a', `select public.qa_edit_message(1, 'x')`), errRes);
await expect('GV không sửa lời nhắn của HS', () => as('t', `select public.qa_edit_message(1, 'x')`), errRes);
await expect('Phụ huynh không sửa được', () => as('p', `select public.qa_edit_message(2, 'x')`), errRes);
await expect('Thầy Tân sửa câu trả lời: đổi chữ, thay file', async () => {
  await as('t', `insert into storage.objects (bucket_id, name) values ('tdm', 'qa/1/giai2.jpg')`);
  return as('t', `select public.qa_edit_message(2, 'Lời giải đã sửa', array['qa/1/giai2.jpg'], array['qa/1/giai.pdf']) as removed`); },
  (r, e) => !e && JSON.stringify(r.rows[0].removed) === '["qa/1/giai.pdf"]');
await expect('HS thấy câu trả lời đã sửa, có dấu "đã sửa" và file mới', () => as('a',
  `select m.body, m.edited_at, array(select path from public.qa_files f where f.message_id = m.id) as files from public.qa_messages m where m.id = 2`),
  (r, e) => !e && r.rows[0].body === 'Lời giải đã sửa' && r.rows[0].edited_at && JSON.stringify(r.rows[0].files) === '["qa/1/giai2.jpg"]');
await expect('Sửa xong HS có dấu "mới"', () => as('a', 'select student_unread from public.qa_threads where id = 1'),
  (r, e) => !e && r.rows[0].student_unread === true);
await expect('GV xóa được file đã gỡ khỏi câu trả lời', () => as('t', `delete from storage.objects where name = 'qa/1/giai.pdf'`), rows(1));
await expect('Không sửa thành câu trả lời trống', () => as('t', `select public.qa_edit_message(2, ' ', '{}', array['qa/1/giai2.jpg'])`), errRes);
await expect('Không gắn file của câu khác khi sửa', () => as('t', `select public.qa_edit_message(2, 'x', array['qa/9/a.jpg'])`), errRes);
await expect('Quản trị sửa được', () => as('ad', `select public.qa_edit_message(4, 'Bước 2 dùng hằng đẳng thức số 3')`), rows(1));
await expect('HS không xóa được câu trả lời', () => as('a', `select public.qa_delete_message(4)`), errRes);
await expect('Cô Hoa (đã chuyển đi) không xóa được', () => as('t2', `select public.qa_delete_message(2)`), errRes);
await expect('Thầy Tân xóa câu trả lời mới nhất → lại "chờ trả lời"', async () => {
  await as('t', 'select public.qa_delete_message(4)');
  return as('a', 'select status, student_unread, (select count(*)::int from public.qa_messages) as n from public.qa_threads where id = 1'); },
  (r, e) => !e && r.rows[0].status === 'waiting' && r.rows[0].student_unread === false && r.rows[0].n === 3);
await expect('Xóa câu trả lời trả về file để dọn kho', () => as('t', 'select public.qa_delete_message(2) as paths'),
  (r, e) => !e && JSON.stringify(r.rows[0].paths) === '["qa/1/giai2.jpg"]');
await expect('Câu trả lời đã xóa không còn hiện với HS', () => as('a', 'select id from public.qa_messages where id = 2'), rows(0));

await expect('HS An tạo câu hỏi rồi xóa (chưa ai trả lời)', async () => {
  await as('a', `select public.qa_ask(1, '${U.t}', 'Gửi lỗi')`); return as('a', 'delete from public.qa_threads where id = 2'); }, rows(1));
await expect('Khách (anon) không đọc được', () => as(null, 'select id from public.qa_threads'), errRes);

console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
