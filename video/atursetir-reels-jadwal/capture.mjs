import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(folder, '../..');
const assets = path.join(folder, 'assets');
await mkdir(assets, { recursive: true });

const require = createRequire(path.join(repo, 'package.json'));
const { build } = require('esbuild');
process.env.PLAYWRIGHT_BROWSERS_PATH = 'C:/Users/ZENBOOK/AppData/Local/ms-playwright';
const { chromium } = require('C:/Users/ZENBOOK/AppData/Local/npm-cache/_npx/bbb8a2c4738e2b0c/node_modules/playwright');

const bundledFfmpeg = path.resolve(repo, 'dist/atursetir-video/tools/ffmpeg-9.1-essentials_build/bin/ffmpeg.exe');
const ffmpegBin = existsSync(bundledFfmpeg) ? bundledFfmpeg : 'ffmpeg';

await build({
  stdin: {
    sourcefile: 'reels-jadwal-fixture.tsx',
    resolveDir: repo,
    loader: 'tsx',
    contents: [
      'import React from "react";',
      'import { createRoot } from "react-dom/client";',
      'import { LiveApp } from "./src/live";',
      'import "./src/style.css";',
      'const school = { id: "sample", name: "Kursus Mengemudi Cakrawala", location: "Makassar", timezone: "Asia/Makassar", role: "owner", setup_complete: true };',
      'const progress = { packages: true, instructors: true, vehicles: true, students: true, hasSessionEvidence: true };',
      'const api = async (url, method = "GET", body) => {',
      '  const response = await fetch("/api/v1" + url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });',
      '  const json = await response.json();',
      '  if (!response.ok) throw Error(json.error);',
      '  return json;',
      '};',
      'createRoot(document.querySelector("#root")).render(<LiveApp school={school} userEmail="admin@cakrawala.id" api={api} initialPage="sessions" onNavigate={() => {}} loggingOut={false} onLogout={() => {}} progress={progress} markProgress={() => {}} />);',
    ].join('\n'),
  },
  bundle: true,
  outfile: path.join(folder, 'fixture.js'),
  format: 'iife',
  platform: 'browser',
  define: {
    'import.meta.env.VITE_SUPABASE_URL': 'null',
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': 'null',
    'import.meta.env.VITE_SUPABASE_ANON_KEY': 'null',
    'import.meta.env.VITE_TURNSTILE_SITE_KEY': 'null',
  },
});

const students = [
  { id: 'ayu', name: 'Ayu Pratiwi', phone: '0812-4210-8890', status: 'Aktif', active: true },
  { id: 'bima', name: 'Bima Saputra', phone: '0813-5501-2240', status: 'Aktif', active: true },
  { id: 'lina', name: 'Lina Ramadhani', phone: '0821-8834-1105', status: 'Aktif', active: true },
];
const instructors = [
  { id: 'rina', name: 'Bu Rina', transmission: 'Matic', active: true },
  { id: 'dedi', name: 'Pak Dedi', transmission: 'Matic', active: true },
];
const vehicles = [
  { id: 'brio', name: 'Honda Brio 01', transmission: 'Matic', active: true },
  { id: 'agya', name: 'Toyota Agya 02', transmission: 'Matic', active: true },
];
const bundle = {
  id: 'matic',
  name: 'Paket Matic',
  normal_price: 650000,
  total_sessions: 6,
  transmission: 'Matic',
  session_duration_minutes: 60,
  active: true,
};
const enrollment = {
  ...bundle,
  id: 'ayu-matic',
  student_id: 'ayu',
  package_name: bundle.name,
  agreed_price: bundle.normal_price,
  completed_sessions: 2,
  scheduled_sessions: 1,
  remaining_sessions: 3,
  status: 'Aktif',
};
const schoolSettings = [{
  weekday_closed: false,
  weekday_open: '08:00:00',
  weekday_close: '20:00:00',
  weekend_closed: false,
  weekend_open: '08:00:00',
  weekend_close: '18:00:00',
}];

const today = '2026-11-25';
const rows = [
  { id: 'ayu-next', student_id: 'ayu', student_name: 'Ayu Pratiwi', enrollment_id: 'ayu-matic', instructor_id: 'rina', vehicle_id: 'brio', session_date: today, start_time: '15:00', end_time: '16:00', transmission: 'Matic', status: 'Terkonfirmasi' },
  { id: 'bima-next', student_id: 'bima', student_name: 'Bima Saputra', enrollment_id: 'bima-matic', instructor_id: 'dedi', vehicle_id: 'brio', session_date: today, start_time: '16:00', end_time: '17:00', transmission: 'Matic', status: 'Terkonfirmasi' },
  { id: 'lina-next', student_id: 'lina', student_name: 'Lina Ramadhani', enrollment_id: 'lina-matic', instructor_id: 'dedi', vehicle_id: 'agya', session_date: today, start_time: '18:00', end_time: '19:00', transmission: 'Matic', status: 'Menunggu konfirmasi' },
];

const writes = [];
const errors = [];
const assetFiles = {
  '/fixture.js': ['fixture.js', 'text/javascript'],
  '/fixture.css': ['fixture.css', 'text/css'],
};
const paged = items => ({ items, total: items.length, page: 1, pageSize: 100 });

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const send = (data, code = 200) => {
    response.writeHead(code, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(data));
  };
  if (url.pathname in assetFiles) {
    const [file, type] = assetFiles[url.pathname];
    response.writeHead(200, { 'Content-Type': type });
    return response.end(await readFile(path.join(folder, file)));
  }
  if (url.pathname === '/favicon.ico') {
    response.writeHead(204);
    return response.end();
  }
  if (url.pathname === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html' });
    return response.end('<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/fixture.css"><title>AturSetir</title></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
  }
  const [resource, id] = url.pathname.split('/').slice(5);
  if (request.method === 'PATCH' && resource === 'sessions' && id === 'ayu-next') {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks));
    writes.push(body);
    Object.assign(rows.find(item => item.id === id), body);
    return send(id);
  }
  switch (resource) {
    case 'students': return send(paged(students));
    case 'instructors': return send(instructors);
    case 'vehicles': return send(vehicles);
    case 'packages': return send([bundle]);
    case 'settings': return send(schoolSettings);
    case 'student_enrollments': return send(paged(url.searchParams.get('student_id') === 'ayu' ? [enrollment] : []));
    case 'sessions': {
      const from = url.searchParams.get('date_from');
      const through = url.searchParams.get('date_to');
      const visible = rows
        .filter(item => (!from || item.session_date >= from) && (!through || item.session_date <= through))
        .sort((a, b) => a.session_date.localeCompare(b.session_date) || a.start_time.localeCompare(b.start_time));
      return send(paged(visible));
    }
    default:
      errors.push(url.pathname);
      return send({ error: 'Data contoh tidak tersedia.' }, 404);
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const viewport = { width: 700, height: 900 };
const browser = await chromium.launch({ headless: true });
const origin = 'http://127.0.0.1:' + server.address().port;
const timing = {};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

try {
  const context = await browser.newContext({
    viewport,
    timezoneId: 'Asia/Makassar',
    recordVideo: { dir: assets, size: viewport },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const started = performance.now();
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.setFixedTime(new Date('2026-11-25T06:00:00Z'));
  const nowSec = () => Number(((performance.now() - started) / 1000).toFixed(3));
  const mark = name => { timing[name] = nowSec(); };
  const click = async locator => {
    await locator.hover();
    await wait(240);
    await locator.click();
  };

  await page.goto(origin);
  await page.getByRole('heading', { name: 'Jadwal', exact: true }).waitFor();
  const ayu = page.locator('.live-agenda article').filter({ hasText: 'Ayu Pratiwi' });
  await ayu.waitFor();

  // Scroll down slightly so filter + today's sessions fill the compact mobile screen cleanly (and hide fixed bottom tab bar if needed? No, keep authentic mobile UI and scroll right to the agenda!)
  await page.evaluate(() => { window.scrollTo({ top: 118, behavior: 'instant' }); });
  await wait(200);
  await page.screenshot({ path: path.join(assets, 'jadwal-full.png'), animations: 'disabled' });

  await page.evaluate(() => {
    const pointer = document.createElement('div');
    pointer.style.cssText = 'position:fixed;top:0;left:0;width:18px;height:18px;border:2.5px solid #212121;border-radius:50%;background:#ffd21a;pointer-events:none;z-index:10000;opacity:0;transition:transform 130ms ease-out;';
    document.body.append(pointer);
    document.addEventListener('pointermove', event => {
      pointer.style.opacity = '1';
      pointer.style.transform = 'translate3d(' + (event.clientX - 9) + 'px,' + (event.clientY - 9) + 'px,0)';
    });
    document.addEventListener('pointerdown', () => { pointer.style.scale = '.72'; });
    document.addEventListener('pointerup', () => { pointer.style.scale = '1'; });
  });

  await wait(1200);
  mark('clipStart');
  await page.mouse.move(280, 220);
  await wait(1100);

  mark('clickUbah');
  await click(ayu.getByRole('button', { name: 'Ubah', exact: true }));
  const editor = page.getByRole('dialog', { name: 'Ubah sesi latihan' });
  await editor.locator('option[value=ayu-matic]').waitFor({ state: 'attached', timeout: 6000 });

  const assertFullEditor = async () => {
    const bounds = await editor.evaluate(el => ({ top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, scrollTop: el.scrollTop }));
    assert.ok(bounds.scrollHeight <= bounds.clientHeight + 1 && bounds.scrollTop === 0, JSON.stringify(bounds));
    assert.ok(bounds.top >= 70 && bounds.bottom <= 830, JSON.stringify(bounds));
  };
  await assertFullEditor();
  await wait(300);

  const hour = editor.getByRole('combobox', { name: 'Jam mulai: jam', exact: true });
  await hour.hover({ position: { x: 12, y: 12 } });
  await wait(320);
  await hour.fill('16');
  await page.mouse.move(480, 490);
  await page.keyboard.press('Tab');
  await wait(550);

  mark('clickSimpanConflict');
  await click(editor.getByRole('button', { name: 'Simpan', exact: true }));
  await editor.getByText(/Honda Brio 01 sudah terjadwal/).waitFor();
  await assertFullEditor();
  assert.equal(writes.length, 0);
  mark('conflictShown');
  await page.screenshot({ path: path.join(assets, 'conflict-full.png'), animations: 'disabled' });

  await wait(3200);

  mark('retryStart');
  await hour.hover({ position: { x: 12, y: 12 } });
  await wait(240);
  await hour.fill('17');
  await page.mouse.move(480, 490);
  await page.keyboard.press('Tab');
  await wait(480);

  mark('clickSimpanSuccess');
  await click(editor.getByRole('button', { name: 'Simpan', exact: true }));
  await editor.waitFor({ state: 'hidden' });
  await ayu.locator('.agenda-time').filter({ hasText: /^17:00/ }).waitFor();
  assert.equal(writes.length, 1);
  mark('savedShown');

  timing.ayuSavedBox = await ayu.boundingBox();
  await page.mouse.move(480, 420);
  await page.screenshot({ path: path.join(assets, 'saved-full.png'), animations: 'disabled' });
  await wait(4500);
  mark('clipEnd');

  assert.deepEqual(errors, []);
  const rawVideo = page.video();
  await context.close();
  const webmPath = path.join(assets, 'workspace-full.webm');
  await rawVideo.saveAs(webmPath);

  execFileSync(ffmpegBin, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-ss', String(Math.max(0, timing.clipStart - 0.1)),
    '-t', '14.5',
    '-i', webmPath,
    '-vf', 'crop=700:760:0:70,scale=768:834:flags=lanczos',
    '-c:v', 'libx264', '-crf', '14', '-preset', 'fast',
    '-pix_fmt', 'yuv420p', '-r', '30', '-g', '15', '-an',
    path.join(assets, 'jadwal-full.mp4'),
  ]);

  await writeFile(path.join(assets, 'timing-full.json'), JSON.stringify(timing, null, 2));
  console.log(JSON.stringify(timing));
} finally {
  await browser.close();
  server.close();
}
