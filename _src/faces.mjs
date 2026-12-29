// Line art for each layer of the hologram, saved as one-channel masks (white = line). The 3D stage gives it colour.
// Content comes from the loyalty app we really built in Shell.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), pw = createRequire(process.env.HOME + '/tiktok-studio/')('patchright');
const font = (w, n) => `@font-face{font-family:H;font-weight:${w};src:url(data:font/ttf;base64,${fs.readFileSync(`${root}/assets/fonts/Host-Grotesk-${n}.ttf`).toString('base64')})}`;
const R = (x, y, w, h, r = 16, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`, L = (d, a = '') => `<path d="${d}" ${a}/>`, C = (x, y, r, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`;
const T = (x, y, t, s = 40, a = '') => `<text x="${x}" y="${y}" font-size="${s}" ${a}>${t}</text>`, soft = 'opacity=".5"', fill = 'fill="#fff" stroke="none"';
const icon = { mail: `${R(0, 0, 200, 140, 18)}${L('M8 14L100 84L192 14')}`, shield: L('M100 -10L190 22V84Q190 136 100 168Q10 136 10 84V22ZM62 78L90 106L142 50'), card: `${R(0, 0, 200, 136, 18)}${L('M0 42H200M24 104H76')}` };
const img = (f) => `data:image/jpeg;base64,${fs.readFileSync(`${root}/assets/${f}`).toString('base64')}`;
const photo = (f, x, y, w, h, fit = 'xMidYMid slice') => `<clipPath id="c${x}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24"/></clipPath><image href="${img(f)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}" clip-path="url(#c${x})" style="filter:grayscale(1) contrast(1.35) brightness(.72)"/>${R(x, y, w, h, 24)}`;
const mark = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="none" fill="#fff"><rect width="1000" height="1000" rx="120" opacity=".2"/><path d="M317.600 501.300L682.400 369.900V498.700L317.600 630.100Z" opacity=".75"/><path d="M201 178H320.600V822H201ZM679.400 178H799V822H679.400Z"/></g>`;
const plate = (ic, t1, t2) => `<g transform="translate(74 420) scale(1.0)" stroke-width="5">${icon[ic]}</g>${T(326, 478, t1, 76, 'font-weight="500"')}${T(326, 562, t2, 76, 'font-weight="500"')}${mark(832, 540, .1)}`;
const bar = `${R(40, 36, 150, 22, 11, fill)}${[560, 700, 840].map((x) => R(x, 38, 100, 18, 9, soft)).join('')}${L('M0 92H1000', soft)}`;
const chip = (x, y, w, t, on) => `${R(x, y, w, 92, 20, on ? fill : '')}${on ? `<text x="${x + 30}" y="${y + 60}" font-size="42" font-weight="600" style="fill:#000">${t}</text>` : T(x + 30, y + 60, t, 42, 'font-weight="600"')}`;
const star = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" ${fill} d="M50 2L63 36L99 38L71 60L81 96L50 75L19 96L29 60L1 38L37 36Z"/>`;
const admin = (name, nav, rows) => `${L('M262 0V680', soft)}${T(44, 398, name, 42, 'font-weight="600"')}${T(44, 466, nav[0], 36, soft)}${R(26, 492, 212, 60, 16)}${T(44, 534, nav[1], 36, 'font-weight="600"')}${T(44, 606, nav[2], 36, soft)}${rows.map((t, i) => `${T(312, 398 + i * 100, t, 50, 'font-weight="500"')}${R(826, 356 + i * 100, 116, 58, 29)}${C(912, 385 + i * 100, 19, fill)}${i < 2 ? L(`M312 ${434 + i * 100}H942`, soft) : ''}`).join('')}`;
const data = (names) => `${names.map((t, i) => T(180 + i * 320, 624, t, 46, 'text-anchor="middle" font-weight="500"')).join('')}${L('M292 470H388M612 470H708', 'stroke-dasharray="10 12"')}`;
const say = (a, b) => `${T(54, 400, a, 84, 'font-weight="500"')}${T(54, 484, b, 84, 'font-weight="500"')}`;
// Four apps a merchant could build in Shell, and the one part each is missing.
const F = {
  loyalty_front: `${bar}${say('Points on', 'every order')}${chip(54, 528, 250, '$5 off', 1)}${chip(326, 528, 250, '$10 off')}${photo('mug.jpg', 640, 300, 306, 320)}`,
  loyalty_settings: admin('Loyalty', ['Members', 'Program', 'Rewards'], ['1 point for each $1', 'Bronze 5% off', 'Gold 15% off']), loyalty_back: data(['Orders', 'Customers', 'Points']), loyalty_part: plate('mail', 'Marketing', 'email'),
  reviews_front: `${bar}${say('“Great in', 'the hand.”')}${[0, 1, 2, 3, 4].map((i) => star(54 + i * 92, 534, .78)).join('')}${photo('mug.jpg', 640, 300, 306, 320)}`,
  reviews_settings: admin('Reviews', ['All', 'Rules', 'Design'], ['I approve each one', 'Allow photos', 'Verified buyers']), reviews_back: data(['Orders', 'Products', 'Reviews']), reviews_part: plate('mail', 'Review', 'request'),
  giveaway_front: `${bar}${say('Win a candle', 'a month')}${R(54, 528, 330, 92, 20)}${T(84, 588, 'Your email', 40, soft)}${chip(406, 528, 170, 'Enter', 1)}${photo('candle.jpg', 640, 300, 306, 320)}`,
  giveaway_settings: admin('Giveaway', ['Entries', 'Rules', 'Winner'], ['One entry each', 'Ends on Sunday', 'Pick at random']), giveaway_back: data(['Entries', 'Customers', 'Winners']), giveaway_part: plate('shield', 'Bot', 'protection'),
  cod_front: `${bar}${say('Your cart', '$420.00')}${chip(54, 528, 300, 'Check out', 1)}${photo('mug.jpg', 640, 300, 306, 320)}`,
  cod_settings: admin('Cash', ['Orders', 'Rules', 'Buyers'], ['Cash up to $200', 'Card over $200', 'Trusted buyers']), cod_back: data(['Orders', 'Customers', 'Rules']), cod_part: plate('card', 'Payment', 'rules'),
  grid: `${[...Array(41)].map((_, i) => L(`M${i * 25} 0V1000M0 ${i * 25}H1000`, `stroke-width="${i % 5 ? .8 : 1.8}" opacity="${i % 5 ? .35 : 1}"`)).join('')}`
};
const b = await pw.chromium.launch({ headless: true, executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell' });
for (const [k, h] of Object.entries(F)) { const H = k === 'grid' ? 1000 : 680, p = await b.newPage({ viewport: { width: 1000, height: H }, deviceScaleFactor: 1.6 });
  await p.setContent(`<style>${font(400, 'Regular')}${font(500, 'Medium')}${font(600, 'SemiBold')}*{margin:0}body{background:#000}svg{display:block;font-family:H;letter-spacing:-.03em}text{fill:#fff;stroke:none}</style><svg width="1000" height="${H}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${h}</svg>`); await p.waitForTimeout(150);
  await p.screenshot({ path: `/tmp/face-${k}.png` }); await p.close(); execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("L").convert("RGB").save(sys.argv[2],quality=86,method=6)', `/tmp/face-${k}.png`, `${root}/assets/h/${k}.webp`]); }
await b.close();
