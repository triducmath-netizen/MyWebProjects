// Quét chữ bất thường trong đề đã sinh: node scan.mjs <thư mục> <regex tên file>
import fs from 'node:fs';
const [dir, re] = process.argv.slice(2);
for (const f of fs.readdirSync(dir).filter((f) => new RegExp(re).test(f) && f.endsWith('.json'))) {
  const e = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8')).exams[0];
  e.questions.forEach((q, i) => { for (const t of [q.prompt, q.explanation, ...(q.options || [])]) {
    const o = t.replace(/\$[^$]+\$/g, '#').replace(/km\/h|m\/(?:s|phút)|(?<=# )[gml]{1,2}(?![\p{L}])/gu, 'ĐV');
    if (/[<>@_^\·°∈√=]|\$/.test(o) || /(?<![\p{L}\d])[b-dfghjklnpqrstvz](?![\p{L}\d)/²³])/u.test(o.replace(/^[abcd]\) /gm, '')) || /##/.test(o)) console.log(f.slice(0, 30), i + 1, o.slice(0, 200));
  } });
}
