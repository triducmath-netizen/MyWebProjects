// Ảnh ghép để soát hình: node anh-ghep.mjs <thư mục hình, vd bai-32> <file png ra>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
const { Resvg } = createRequire(path.join(homedir(), '.claude/skills/lam-de-kiem-tra-theo-bai-hoc/package.json'))('@resvg/resvg-js');
const [d, out] = process.argv.slice(2);
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../hinh', d);
const order = { tb: 0, kha: 1, gioi: 2 };
const files = fs.readdirSync(dir).sort((a, b) => order[a.split('-')[0]] - order[b.split('-')[0]] || a.localeCompare(b));
const W = 400, H = 300, C = 4;
let b = '';
const font = { loadSystemFonts: false, fontFiles: ['times', 'timesi', 'timesbd', 'timesbi', 'arial', 'seguisym'].map((f) => `C:/Windows/Fonts/${f}.ttf`), defaultFontFamily: 'Times New Roman' };
files.forEach((f, i) => {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const [, , , w, h] = s.match(/viewBox="([\d.-]+) ([\d.-]+) ([\d.]+) ([\d.]+)"/).map(Number);
  const k = Math.min((W - 16) / w, (H - 36) / h), x = (i % C) * W + 8, y = Math.floor(i / C) * H + 26;
  const png = new Resvg(s, { fitTo: { mode: 'width', value: Math.round(w * k * 2) }, font }).render().asPng();
  b += `<text x="${x}" y="${y - 7}" font-size="15" font-family="Arial" fill="#a00">${f}</text><rect x="${x}" y="${y}" width="${w * k}" height="${h * k}" fill="none" stroke="#bbb"/><image x="${x}" y="${y}" width="${w * k}" height="${h * k}" href="data:image/png;base64,${Buffer.from(png).toString('base64')}"/>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${C * W}" height="${Math.ceil(files.length / C) * H}"><rect width="100%" height="100%" fill="#fff"/>${b}</svg>`;
fs.writeFileSync(out, new Resvg(svg, { font }).render().asPng());
console.log(files.length, 'hình');
