// Kiểm thử: giao lại đề đã giao — em đã làm thì không thấy, không làm lại, không tính "không nộp".
//   npm i --no-save @electric-sql/pglite@0.2.17 && node supabase/tests/reassign-skip-done.test.mjs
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
const rows = (n) => (r, e) => !e && r.rows.length === n;
const due = new Date(Date.now() + 7 * 864e5).toISOString();
const assign = (quiz) => as('t1', `select public.assign_bank_quiz(1, ${quiz}, '${due}', 45) as id`).then((r) => r.rows[0].id);

// Lần giao 1: em A làm xong, em B chưa làm.
const C1 = await assign(P);
await as('s1', 'select public.start_quiz($1)', [C1]);
const blocked = (r, e) => !!e && /còn hiệu lực/.test(e.message);
await expect('Đang còn hạn: không giao trùng được', () => assign(P), blocked);
// Cho bản giao 1 quá hạn.
await db.query("update public.quizzes set due_at = now() - interval '1 second' where id = $1", [C1]);
await expect('Quá hạn, chưa giao lại: em B vẫn thấy bản cũ (không nộp)', () => as('s2', 'select id from public.quizzes where id = $1', [C1]), rows(1));
// Lần giao 2 (giao lại cùng đề).
const C2 = await assign(P);
await expect('Giao lại rồi: không giao thêm lần nữa khi còn hạn', () => assign(P), blocked);
await expect('Em B: bản cũ chưa làm không còn hiện', () => as('s2', 'select id from public.quizzes where id = $1', [C1]), rows(0));
await expect('Phụ huynh em B: danh sách không có bản cũ', () => as('s2', 'select id from public.child_quiz_list(2) where id = $1', [C1]), rows(0));
await expect('GV: biết bản cũ của em B đã được thay', () => as('t1', 'select public.quiz_replaced_pairs($1::bigint[]) as r', [[C1]]),
  (r, e) => !e && r.rows[0].r.length === 1 && Number(r.rows[0].r[0].student_id) === 2);
await expect('GV lớp khác: không xem được cặp đã thay', () => as('t2', 'select public.quiz_replaced_pairs($1::bigint[]) as r', [[C1]]),
  (r, e) => !e && r.rows[0].r.length === 0);
await expect('GV: danh sách "đã làm lần trước" của bản cũ không gồm em bị thay', () => as('t1', 'select public.quiz_done_elsewhere_students($1) as id', [C1]), rows(0));
await expect('Báo cáo tuần: em B không còn dòng "không nộp" của bản cũ', () => as('t1', 'select public.class_week_report(1, now()::date) as r'),
  (r, e) => !e && !r.rows[0].r.scores.some((x) => x.key === `q${C1}` && Number(x.student_id) === 2)
    && r.rows[0].r.scores.some((x) => x.key === `q${C1}` && Number(x.student_id) === 1));
await expect('Em A (đã làm): không thấy bản giao lại', () => as('s1', 'select id from public.quizzes where id = $1', [C2]), rows(0));
await expect('Em A: vẫn thấy bản đã làm', () => as('s1', 'select id from public.quizzes where id = $1', [C1]), rows(1));
await expect('Em A: không bắt đầu được bản giao lại', () => as('s1', 'select public.start_quiz($1)', [C2]),
  (r, e) => !!e && /lần giao trước/.test(e.message));
await expect('Em B (chưa làm): thấy bản giao lại', () => as('s2', 'select id from public.quizzes where id = $1', [C2]), rows(1));
await expect('Em B: làm được bản giao lại', () => as('s2', 'select public.start_quiz($1)', [C2]), (r, e) => !e);
await expect('Phụ huynh em A: danh sách không có bản giao lại', () => as('s1', 'select id from public.child_quiz_list(1) where id = $1', [C2]), rows(0));
await expect('GV: biết em A đã làm ở lần giao trước', () => as('t1', 'select public.quiz_done_elsewhere_students($1) as id', [C2]),
  (r, e) => !e && r.rows.length === 1 && Number(r.rows[0].id) === 1);
await expect('GV lớp khác: không xem được', () => as('t2', 'select public.quiz_done_elsewhere_students($1) as id', [C2]), rows(0));
await expect('HS: không gọi thẳng quiz_done_elsewhere', () => as('s1', 'select public.quiz_done_elsewhere(1, 1)'), (r, e) => !!e);

// Bài về nhà theo bài: giao lại cùng bài → em đã làm không được giao đề mới.
await db.query(`insert into public.quizzes (class_id, title, grade, topic, level, slug, published, usage, chapter, lesson_no)
  values (null, 'Bài 13 — Đề 2', 6, 'Số nguyên', 'tb', 'w2', true, 'homework', 'Chương III. Số nguyên', 13)`);
const H1 = (await as('t1', `select public.assign_homework(1, 'Số nguyên', '${due}', 45) as r`)).rows[0].r;
const mine1 = (await db.query('select id from public.quizzes where homework_id = $1 and student_id = 1', [H1.homework_id])).rows[0].id;
await as('s1', 'select public.start_quiz($1)', [mine1]);
const H2 = (await as('t1', `select public.assign_homework(1, 'Số nguyên', '${due}', 45) as r`)).rows[0].r;
await expect('Giao lại bài về nhà: chỉ giao cho em chưa làm', () => Promise.resolve(H2), (r) => r.students === 1);
await expect('Em A: không có đề ở lượt giao lại', () => db.query('select id from public.quizzes where homework_id = $1 and student_id = 1', [H2.homework_id]), rows(0));
await expect('Em B: có đề ở lượt giao lại', () => db.query('select id from public.quizzes where homework_id = $1 and student_id = 2', [H2.homework_id]), rows(1));

// Báo cáo tuần: em A không bị tính "không nộp" ở bản giao lại.
await expect('Báo cáo tuần: em A không có dòng ở bản giao lại, em B có', () => as('t1', 'select public.class_week_report(1, $1::date) as r', [due]),
  (r, e) => { if (e) return false; const sc = r.rows[0].r.scores.filter((x) => x.key === `q${C2}`);
    return !sc.some((x) => Number(x.student_id) === 1) && sc.some((x) => Number(x.student_id) === 2); });

// Thu hồi thì được giao lại.
await db.query('update public.quizzes set published = false where id = $1', [C2]);
await expect('Đã thu hồi: giao lại được', () => assign(P), (r, e) => !e);

// Bài về nhà: quá hạn rồi giao lại → em chưa làm chỉ còn đề mới.
const old = (await db.query('select id from public.quizzes where homework_id = $1 and student_id = 2', [H2.homework_id])).rows[0].id;
await db.query("update public.quizzes set due_at = now() - interval '1 second' where homework_id in ($1, $2)", [H1.homework_id, H2.homework_id]);
const H3 = (await as('t1', `select public.assign_homework(1, 'Số nguyên', '${due}', 45) as r`)).rows[0].r;
await expect('Về nhà giao lại: em B chỉ thấy đề của lượt mới', () => as('s2', 'select homework_id from public.quizzes where homework_id is not null'),
  (r, e) => !e && r.rows.length === 1 && Number(r.rows[0].homework_id) === Number(H3.homework_id));
await expect('Về nhà giao lại: GV biết đề cũ đã được thay', () => as('t1', 'select public.quiz_replaced_pairs($1::bigint[]) as r', [[old]]),
  (r, e) => !e && r.rows[0].r.length === 1);

console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
