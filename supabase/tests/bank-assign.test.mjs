// Kiểm thử: giao một đề ngân hàng cho lớp ngay từ tab Ngân hàng đề (assign_bank_quiz).
//   npm i --no-save @electric-sql/pglite@0.2.17 && node supabase/tests/bank-assign.test.mjs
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

// Lớp 6A (GV t1, 2 học sinh), lớp 6B (GV t2, 1 học sinh).
const U = { t1: '00000000-0000-0000-0000-0000000000b1', t2: '00000000-0000-0000-0000-0000000000b2',
  s1: '00000000-0000-0000-0000-0000000000c1', s2: '00000000-0000-0000-0000-0000000000c2',
  s3: '00000000-0000-0000-0000-0000000000c3' };
await db.exec(`
  insert into auth.users (id, email, raw_app_meta_data) values
   ('${U.t1}', 't1@x', '{"role":"teacher"}'), ('${U.t2}', 't2@x', '{"role":"teacher"}'),
   ('${U.s1}', 's1@x', '{}'), ('${U.s2}', 's2@x', '{}'), ('${U.s3}', 's3@x', '{}');
  insert into public.classes (name, grade) values ('6A', 6), ('6B', 6);
  insert into public.teacher_classes (teacher_id, class_id) values ('${U.t1}', 1), ('${U.t2}', 2);
  insert into public.students (code, full_name, class_id, parent_id) values
   ('HS1', 'Em A', 1, '${U.s1}'), ('HS2', 'Em B', 1, '${U.s2}'), ('HS3', 'Em C', 2, '${U.s3}');
`);

// Ngân hàng: 1 đề luyện tập (có hình), 1 đề luyện tập đang ẩn, 1 đề về nhà theo bài.
const mk = async (title, slug, published, usage, extra = '') => (await db.query(
  `insert into public.quizzes (class_id, title, grade, topic, level, slug, published, time_limit_min, usage, chapter, lesson_no)
   values (null, $1, 6, 'Số nguyên', 'tb', $2, $3, 45, $4, ${usage === 'homework' ? "'Chương III. Số nguyên', 13" : 'null, null'}) returning id`,
  [title, slug, published, usage])).rows[0].id;
const P = await mk('Số nguyên — Mức độ 1', 'p1', true, 'practice');
const H = await mk('Số nguyên — ẩn', 'p2', false, 'practice');
const W = await mk('Bài 13 — Đề 1', 'w1', true, 'homework');
for (const id of [P, H, W]) {
  const q = (await db.query(`insert into public.quiz_questions (quiz_id, position, kind, prompt, options, points, image_path)
     values ($1, 1, 'short', 'Tính', null, 10, $2) returning id`, [id, `quizzes/${id}/h.png`])).rows[0].id;
  await db.query(`insert into public.quiz_keys (question_id, answer, explanation) values ($1, '["5"]', 'Lời giải')`, [q]);
}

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
const errRes = (r, e) => !!e;
const rows = (n) => (r, e) => !e && r.rows.length === n;
const due = new Date(Date.now() + 7 * 864e5).toISOString();
const assign = (cls, quiz, d = due, lim = 45) => `select public.assign_bank_quiz(${cls}, ${quiz}, '${d}', ${lim}) as id`;

await expect('GV: bank_quizzes có usage/chapter/lesson_no', () => as('t1', 'select usage, chapter, lesson_no from public.bank_quizzes() where id = $1', [W]),
  (r, e) => !e && r.rows[0]?.usage === 'homework' && r.rows[0]?.chapter === 'Chương III. Số nguyên' && r.rows[0]?.lesson_no === 13);
await expect('HS: không gọi được bank_quizzes', () => as('s1', 'select * from public.bank_quizzes()'), (r, e) => !!e || r.rows.length === 0);
await expect('Khách: không gọi được assign_bank_quiz', () => as(null, assign(1, P)), errRes);
await expect('HS: không giao được bài', () => as('s1', assign(1, P)), errRes);
await expect('GV: không giao cho lớp người khác', () => as('t1', assign(2, P)), errRes);
await expect('GV: không giao đề đang ẩn', () => as('t1', assign(1, H)), errRes);
await expect('GV: không giao đề về nhà theo bài bằng hàm này', () => as('t1', assign(1, W)), errRes);
await expect('GV: hạn nộp trong quá khứ bị từ chối', () => as('t1', assign(1, P, '2000-01-01T00:00:00Z')), errRes);
await expect('GV: thời gian làm 0 phút bị từ chối', () => as('t1', assign(1, P, due, 0)), errRes);

let C;
await expect('GV: giao đề luyện tập cho lớp mình', () => as('t1', assign(1, P)), (r, e) => !e && (C = r.rows[0]?.id) > 0);
await expect('Bản chép: đề của lớp, đã giao, đúng hạn và giờ', () => db.query(
  'select class_id, published, time_limit_min, source_quiz_id, slug, student_id, homework_id from public.quizzes where id = $1', [C]),
  (r, e) => !e && r.rows[0].class_id === 1 && r.rows[0].published && r.rows[0].time_limit_min === 45
    && r.rows[0].source_quiz_id === P && r.rows[0].slug === null && r.rows[0].student_id === null && r.rows[0].homework_id === null);
await expect('Bản chép: đủ câu hỏi và đáp án, dùng chung hình', () => db.query(
  `select q.image_path, k.answer from public.quiz_questions q join public.quiz_keys k on k.question_id = q.id where q.quiz_id = $1`, [C]),
  (r, e) => !e && r.rows.length === 1 && r.rows[0].image_path === `quizzes/${P}/h.png`);
await expect('GV: thấy đề ở danh sách đề của lớp', () => as('t1', 'select id from public.quizzes where class_id = 1 and homework_id is null'), rows(1));
await expect('HS lớp 6A: thấy đề được giao', () => as('s1', 'select id from public.quizzes where id = $1', [C]), rows(1));
await expect('HS lớp 6A: xem được hình của đề gốc', () => as('s1', 'select public.storage_can_view($1) as ok', [`quizzes/${P}/h.png`]),
  (r, e) => !e && r.rows[0].ok === true);
await expect('HS lớp 6B: không thấy đề lớp 6A', () => as('s3', 'select id from public.quizzes where id = $1', [C]), rows(0));
await expect('HS lớp 6B: không xem được hình đề về nhà', () => as('s3', 'select public.storage_can_view($1) as ok', [`quizzes/${W}/h.png`]),
  (r, e) => !e && r.rows[0].ok === false);
await expect('Ngân hàng: đề gốc không đổi (vẫn không thuộc lớp)', () => db.query('select class_id from public.quizzes where id = $1', [P]),
  (r, e) => !e && r.rows[0].class_id === null);

console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
