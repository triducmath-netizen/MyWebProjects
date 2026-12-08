// Kiểm thử: báo cáo tuần (bảng điểm lớp, phiếu điểm từng em, phân tích câu sai, nhãn câu hỏi).
//   npm i --no-save @electric-sql/pglite@0.2.17 && node supabase/tests/weekly-reports.test.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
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

// Lớp 12A (GV t1): em A (tài khoản s1, phụ huynh p liên kết), em B (s2). Lớp 12B (GV t2): em D.
const U = { t1: '00000000-0000-0000-0000-0000000000b1', t2: '00000000-0000-0000-0000-0000000000b2',
  s1: '00000000-0000-0000-0000-0000000000c1', s2: '00000000-0000-0000-0000-0000000000c2',
  s4: '00000000-0000-0000-0000-0000000000c4', p: '00000000-0000-0000-0000-0000000000d1' };
await db.exec(`
  insert into auth.users (id, email, raw_app_meta_data) values
   ('${U.t1}', 't1@x', '{"role":"teacher"}'), ('${U.t2}', 't2@x', '{"role":"teacher"}'),
   ('${U.s1}', 's1@x', '{}'), ('${U.s2}', 's2@x', '{}'), ('${U.s4}', 's4@x', '{}'), ('${U.p}', 'p@x', '{}');
  insert into public.classes (name, grade) values ('12A', 12), ('12B', 12);
  insert into public.teacher_classes (teacher_id, class_id) values ('${U.t1}', 1), ('${U.t2}', 2);
  insert into public.students (code, full_name, class_id, parent_id) values
   ('HS1', 'Em A', 1, '${U.s1}'), ('HS2', 'Em B', 1, '${U.s2}'), ('HS4', 'Em D', 2, '${U.s4}');
  update public.students set created_at = '2026-01-01';
  insert into public.parent_links (student_id, parent_id) values (1, '${U.p}');

  -- Bài giấy tuần 07/12/2026 (2 câu đã khai báo) + một bài tuần trước (không được hiện).
  insert into public.assessments (class_id, week_start, title, max_score, items) values
   (1, '2026-12-07', 'Kiểm tra 15 phút', 10, '[{"label":"Câu 1","nang_luc":["TD"]},{"label":"Câu 2","nang_luc":["MH"],"kien_thuc":"Bài toán thực tế"}]'),
   (1, '2026-11-30', 'Bài tuần trước', 10, null);
  insert into public.results (assessment_id, student_id, score, wrong_items) values (1, 1, 8, '[1]'), (1, 2, 6, null), (2, 1, 9, null);

  -- Bài trực tuyến của lớp, hạn nộp thứ Hai 07/12 (đã qua): A nộp, B không nộp.
  insert into public.quizzes (class_id, title, published, due_at, show_key_after)
   values (1, 'Trắc nghiệm tích phân', true, '2026-12-07 20:00+07', 'submit');
  insert into public.quiz_questions (quiz_id, position, kind, prompt, options, points, muc, nang_luc) values
   (1, 1, 'mcq', 'Câu 1', '["a","b","c","d"]', 1, 'VD', '{GQ}'),
   (1, 2, 'tf', 'Câu 2', '["a","b","c","d"]', 1, null, null),
   (1, 3, 'short', 'Câu 3', null, 1, null, null);
  insert into public.quiz_keys (question_id, answer) values (1, '0'), (2, '[true,true,true,true]'), (3, '["2"]');
  insert into public.quiz_attempts (quiz_id, student_id, submitted_at, answers, score, max_score, detail) values
   (1, 1, '2026-12-07 19:00+07', '{"1":1,"2":[true,false,true,true],"3":"2"}', 1.5, 3, '{"1":0,"2":0.5,"3":1}');

  -- Đề chỉ hiện đáp án sau hạn (chưa đặt hạn): phụ huynh chưa thấy phân tích câu.
  insert into public.quizzes (class_id, title, published, due_at, opens_at, show_key_after)
   values (1, 'Đề hiện đáp án sau hạn', true, null, '2026-12-08 08:00+07', 'due');
  insert into public.quiz_questions (quiz_id, position, kind, prompt, options, points) values (2, 1, 'short', 'x', null, 1);
  insert into public.quiz_keys (question_id, answer) values (4, '["1"]');
  insert into public.quiz_attempts (quiz_id, student_id, submitted_at, answers, score, max_score, detail) values
   (2, 1, '2026-12-08 09:00+07', '{"4":"3"}', 0, 1, '{"4":0}');
`);
// Ngân hàng đề bài về nhà (có nhãn) → giao cho lớp, hạn trong tuần.
await db.exec(`
  insert into public.quizzes (class_id, title, grade, topic, level, slug, published, usage)
   values (null, 'Bài 12 — Đề 1', 12, 'Bài 12. Tích phân', 'kha', 'b12-1', true, 'homework');
  insert into public.quiz_questions (quiz_id, position, kind, prompt, options, points, muc, dang, kien_thuc, nang_luc)
   values (3, 1, 'short', 'Tính', null, 1, 'TH', 'Tính tích phân', 'Tính chất tích phân', '{TD}');
  insert into public.quiz_keys (question_id, answer) values (5, '["5"]');
  insert into public.homework (class_id, grade, lesson, title, due_at) values (1, 12, 'Bài 12. Tích phân', 'Về nhà Bài 12', '2026-12-12 21:00+07');
  select public.homework_copy_quiz(1, 3, 1);
`);
// Bài tự luyện (đề luyện tập ngân hàng) em A và em B nộp trong tuần.
await db.exec(`
  insert into public.quizzes (class_id, title, grade, topic, level, slug, published)
   values (null, 'Luyện đề Tích phân', 12, 'Tích phân', 'tb', 'lt-1', true);
  insert into public.quiz_questions (quiz_id, position, kind, prompt, options, points, muc) values (5, 1, 'short', 'y', null, 2, 'NB');
  insert into public.quiz_keys (question_id, answer) values (7, '["1"]');
  insert into public.quiz_attempts (quiz_id, student_id, submitted_at, answers, score, max_score, detail) values
   (5, 1, '2026-12-09 20:00+07', '{"7":"1"}', 2, 2, '{"7":2}'),
   (5, 2, '2026-12-13 23:30+07', '{"7":"2"}', 0, 2, '{"7":0}');
`);
const hwQuiz = (await db.query(`select id from public.quizzes where homework_id = 1`)).rows[0].id;
const hwQ = (await db.query(`select id from public.quiz_questions where quiz_id = $1`, [hwQuiz])).rows[0].id;
await db.query(`insert into public.quiz_attempts (quiz_id, student_id, submitted_at, answers, score, max_score, detail)
  values ($1, 1, '2026-12-11 19:00+07', $2, 0, 1, $3)`, [hwQuiz, `{"${hwQ}":"4"}`, `{"${hwQ}":0}`]);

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
const one = (r) => Object.values(r.rows[0])[0];
const ok = (fn) => (r, e) => !e && fn(one(r));

await expect('Bản chép bài về nhà mang theo nhãn của đề gốc',
  () => db.query(`select muc, kien_thuc from public.quiz_questions where id = $1`, [hwQ]),
  (r, e) => !e && r.rows[0].muc === 'TH' && r.rows[0].kien_thuc === 'Tính chất tích phân');

let rep;
await expect('GV lớp xem bảng điểm tuần (ngày giữa tuần → tuần từ thứ Hai)',
  () => as('t1', `select public.class_week_report(1, '2026-12-09')`),
  ok((x) => { rep = x; return x.week_start === '2026-12-07' && x.week_end === '2026-12-13' && x.students.length === 2; }));
await expect('Có đủ 4 bài trong tuần, không có bài tuần trước',
  async () => rep, (r) => r.items.length === 4 && !r.items.some((i) => i.title === 'Bài tuần trước'));
await expect('Điểm TB lớp bài giấy = 7 (8 và 6)', async () => rep,
  (r) => Number(r.items.find((i) => i.key === 'a1').avg10) === 7);
await expect('Bài trực tuyến: A đã nộp (5/10 quy đổi), B không nộp; TB lớp không tính bài không nộp', async () => rep,
  (r) => r.scores.find((s) => s.key === 'q1' && s.student_id === 1).status === 'done'
    && r.scores.find((s) => s.key === 'q1' && s.student_id === 2).status === 'missed'
    && Number(r.items.find((i) => i.key === 'q1').avg10) === 5);
await expect('Bài về nhà: cột theo lượt giao, điểm của em A', async () => rep,
  (r) => r.items.some((i) => i.key === 'h1') && r.scores.find((s) => s.key === 'h1' && s.student_id === 1)?.status === 'done');
await expect('Phân tích câu: câu Đúng/Sai sai ý b, câu trắc nghiệm có nhãn VD · GQ', async () => rep,
  (r) => {
    const a = r.scores.find((s) => s.key === 'q1' && s.student_id === 1);
    const qs = r.analysis[String(a.attempt_id)];
    return qs.length === 3 && qs[1].sai_y === 'b' && qs[0].muc === 'VD' && qs[0].nang_luc[0] === 'GQ' && Number(qs[0].earned) === 0;
  });
await expect('Bài giấy: câu sai đã đánh dấu và khai báo câu có trong báo cáo', async () => rep,
  (r) => JSON.stringify(r.scores.find((s) => s.key === 'a1' && s.student_id === 1).wrong_items) === '[1]'
    && r.items.find((i) => i.key === 'a1').items.length === 2);

await expect('Tự luyện: 2 lần làm trong tuần (cả 23:30 Chủ nhật giờ VN), TB lớp cùng đề = 5', async () => rep,
  (r) => r.practice.length === 2 && r.practice.every((p) => Number(p.avg10) === 5) && !r.scores.some((x) => x.key.startsWith('p')));
await expect('Tự luyện có phân tích câu', async () => rep, (r) => String(r.practice[0].attempt_id) in r.analysis);

await expect('GV lớp khác KHÔNG xem được lớp này', () => as('t2', `select public.class_week_report(1, '2026-12-09')`), errRes);
await expect('Phụ huynh KHÔNG xem bảng điểm cả lớp', () => as('p', `select public.class_week_report(1, '2026-12-09')`), errRes);
await expect('Khách chưa đăng nhập KHÔNG gọi được', () => as(null, `select public.student_week_report(1, '2026-12-09')`), errRes);

await expect('Phụ huynh CHƯA thấy phiếu khi GV chưa gửi',
  () => as('p', `select public.student_week_report(1, '2026-12-09')`),
  ok((x) => x.not_sent === true && x.items.length === 0 && x.scores.length === 0));
await expect('Học sinh CHƯA thấy phiếu khi GV chưa gửi',
  () => as('s1', `select public.student_week_report(1, '2026-12-09')`), ok((x) => x.not_sent === true));
await expect('GV lớp khác KHÔNG lưu/gửi được',
  () => as('t2', `select public.save_week_reports(1, '2026-12-07', '[{"student_id":1,"comment":"x"}]', true)`), errRes);
await expect('GV KHÔNG gửi cho em lớp khác',
  () => as('t1', `select public.save_week_reports(1, '2026-12-07', '[{"student_id":3,"comment":"x"}]', true)`), errRes);
await expect('Phụ huynh KHÔNG tự gửi được',
  () => as('p', `select public.save_week_reports(1, '2026-12-07', '[{"student_id":1}]', true)`), errRes);
await expect('Phụ huynh KHÔNG đọc thẳng bảng nhận xét', () => as('p', `select * from public.weekly_reports`), errRes);
await expect('GV lưu nhận xét (chưa gửi)',
  () => as('t1', `select public.save_week_reports(1, '2026-12-10', '[{"student_id":1,"comment":"Em cần ôn tích phân."}]')`), ok((n) => n === 1));
await expect('Lưu nhận xét chưa gửi → phụ huynh vẫn chưa thấy',
  () => as('p', `select public.student_week_report(1, '2026-12-09')`), ok((x) => x.not_sent === true));
await expect('GV gửi phụ huynh cả lớp (giữ nhận xét đã lưu)',
  () => as('t1', `select public.save_week_reports(1, '2026-12-07', '[{"student_id":1},{"student_id":2,"comment":"Cố gắng nộp bài đúng hạn."}]', true)`), ok((n) => n === 2));
await expect('Tuần đã gửi hiện trong danh sách tuần của phụ huynh',
  () => as('p', `select public.student_sent_weeks(1)`), (r, e) => !e && r.rows.length === 1);

let mine;
await expect('Phụ huynh xem phiếu của con: chỉ điểm của con + TB lớp',
  () => as('p', `select public.student_week_report(1, '2026-12-09')`),
  ok((x) => { mine = x; return x.students.length === 1 && x.scores.every((s) => s.student_id === 1)
    && Number(x.items.find((i) => i.key === 'a1').avg10) === 7 && x.full === false
    && x.reports[0].comment === 'Em cần ôn tích phân.' && !!x.reports[0].sent_at
    && x.practice.length === 1 && x.practice[0].student_id === 1; }));
await expect('Phụ huynh chưa thấy phân tích bài "hiện đáp án sau hạn"; thấy bài hiện đáp án ngay', async () => mine,
  (r) => {
    const late = r.scores.find((s) => s.key === 'q2');
    const now = r.scores.find((s) => s.key === 'q1');
    return !(String(late.attempt_id) in r.analysis) && String(now.attempt_id) in r.analysis;
  });
await expect('GV thấy cả phân tích bài "hiện đáp án sau hạn"', async () => rep,
  (r) => String(r.scores.find((s) => s.key === 'q2' && s.student_id === 1).attempt_id) in r.analysis);
await expect('Học sinh tự xem phiếu của mình', () => as('s1', `select public.student_week_report(1, '2026-12-09')`),
  ok((x) => x.students[0].code === 'HS1'));
await expect('GV thu hồi phiếu → phụ huynh không thấy nữa',
  async () => { await as('t1', `select public.save_week_reports(1, '2026-12-07', '[{"student_id":1}]', false)`);
    return as('p', `select public.student_week_report(1, '2026-12-09')`); }, ok((x) => x.not_sent === true));
await as('t1', `select public.save_week_reports(1, '2026-12-07', '[{"student_id":1}]', true)`);
await expect('Phụ huynh KHÔNG xem phiếu của em khác', () => as('p', `select public.student_week_report(2, '2026-12-09')`), errRes);
await expect('Học sinh KHÔNG xem phiếu của bạn', () => as('s2', `select public.student_week_report(1, '2026-12-09')`), errRes);
await expect('Không ai gọi thẳng hàm nội bộ', () => as('t1', `select public.week_report_internal(1, '2026-12-09', null, true)`), errRes);

// Gắn nhãn
await expect('GV gắn nhãn câu của đề lớp mình',
  () => as('t1', `select public.set_question_tags(1, '[{"id":2,"position":2,"muc":"TH","dang":"Xét đúng sai","kien_thuc":"Tích phân","nang_luc":["TD","GT"]}]')`),
  ok((n) => n === 1));
await expect('Nhãn đã lưu', () => db.query(`select muc, nang_luc from public.quiz_questions where id = 2`),
  (r, e) => !e && r.rows[0].muc === 'TH' && r.rows[0].nang_luc.join() === 'GT,TD');
await expect('Mức độ sai quy định bị từ chối',
  () => as('t1', `select public.set_question_tags(1, '[{"id":2,"muc":"KHO"}]')`), errRes);
await expect('Mã năng lực lạ bị từ chối',
  () => as('t1', `select public.set_question_tags(1, '[{"id":2,"nang_luc":["XX"]}]')`), errRes);
await expect('GV lớp khác KHÔNG gắn nhãn được',
  () => as('t2', `select public.set_question_tags(1, '[{"id":2,"muc":"NB"}]')`), errRes);
await expect('Phụ huynh KHÔNG gắn nhãn được',
  () => as('p', `select public.set_question_tags(1, '[{"id":2,"muc":"NB"}]')`), errRes);
await expect('Gắn nhãn bài về nhà → ghi cả đề gốc',
  () => as('t1', `select public.set_question_tags($1, $2)`, [hwQuiz, JSON.stringify([{ id: hwQ, position: 1, muc: 'VD', kien_thuc: 'Đổi biến' }])]),
  ok((n) => n === 1));
await expect('Đề gốc trong ngân hàng nhận nhãn mới', () => db.query(`select muc, kien_thuc from public.quiz_questions where id = 5`),
  (r, e) => !e && r.rows[0].muc === 'VD' && r.rows[0].kien_thuc === 'Đổi biến');

// Bài trực tuyến chấm tay (mode manual): đánh dấu câu sai
await db.exec(`insert into public.quiz_attempts (quiz_id, student_id, submitted_at, score, max_score, mode)
  values (1, 2, '2026-12-07 21:00+07', 2, 3, 'manual')`);
const manId = (await db.query(`select id from public.quiz_attempts where student_id = 2 and quiz_id = 1`)).rows[0].id;
await expect('GV đánh dấu câu sai bài chấm tay',
  () => as('t1', `select public.set_manual_wrong($1, '{3}')`, [manId]), (r, e) => !e);
await expect('Chi tiết câu ghi đúng (câu 3 = 0, câu khác đủ điểm), điểm giữ nguyên',
  () => db.query(`select detail, score from public.quiz_attempts where id = $1`, [manId]),
  (r, e) => !e && Number(r.rows[0].detail['3']) === 0 && Number(r.rows[0].detail['1']) === 1 && Number(r.rows[0].score) === 2);
await expect('KHÔNG đánh dấu câu sai cho bài làm trực tuyến (máy đã chấm)',
  () => as('t1', `select public.set_manual_wrong(1, '{1}')`), errRes);
await expect('GV lớp khác KHÔNG đánh dấu được', () => as('t2', `select public.set_manual_wrong($1, '{1}')`, [manId]), errRes);

// Bài giấy: khai báo câu + câu sai (qua quyền bảng sẵn có)
await expect('GV khai báo danh sách câu của bài giấy',
  () => as('t1', `update public.assessments set items = '[{"label":"Câu 1"}]' where id = 1 returning id`), (r, e) => !e && r.rows.length === 1);
await expect('GV đánh dấu câu sai của em',
  () => as('t1', `update public.results set wrong_items = '[0]' where id = 2 returning id`), (r, e) => !e && r.rows.length === 1);
await expect('Phụ huynh KHÔNG sửa câu sai',
  () => as('p', `update public.results set wrong_items = '[]' where id = 1 returning id`), (r, e) => !!e || r.rows.length === 0);
await expect('items phải là mảng',
  () => as('t1', `update public.assessments set items = '{"a":1}' where id = 1`), errRes);

// DUMP=<file>: ghi dữ liệu báo cáo mẫu (để thử trang in trên trình duyệt).
if (process.env.DUMP) writeFileSync(process.env.DUMP, JSON.stringify({ cls: rep, mine }));
console.log(`\n${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
