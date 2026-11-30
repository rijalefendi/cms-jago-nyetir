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
    sourcefile: 'tindak-lanjut-fixture.tsx',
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
      'createRoot(document.querySelector("#root")).render(<LiveApp school={school} userEmail="admin@cakrawala.id" api={api} initialPage="home" onNavigate={() => {}} loggingOut={false} onLogout={() => {}} progress={progress} markProgress={() => {}} />);',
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
const linaEnrollment = {
  ...bundle,
  id: 'lina-matic',
  student_id: 'lina',
  package_name: bundle.name,
  agreed_price: bundle.normal_price,
  completed_sessions: 3,
  scheduled_sessions: 2,
  remaining_sessions: 1,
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
const yesterday = '2026-11-24';
const rows = [
  { id: 'bima-next', student_id: 'bima', student_name: 'Bima Saputra', enrollment_id: 'bima-matic', instructor_id: 'dedi', vehicle_id: 'brio', session_date: today, start_time: '16:00', end_time: '17:00', transmission: 'Matic', status: 'Terkonfirmasi' },
  { id: 'ayu-next', student_id: 'ayu', student_name: 'Ayu Pratiwi', enrollment_id: 'ayu-matic', instructor_id: 'rina', vehicle_id: 'brio', session_date: today, start_time: '17:00', end_time: '18:00', transmission: 'Matic', status: 'Terkonfirmasi' },
  { id: 'lina-next', student_id: 'lina', student_name: 'Lina Ramadhani', enrollment_id: 'lina-matic', instructor_id: 'dedi', vehicle_id: 'agya', session_date: today, start_time: '18:00', end_time: '19:00', transmission: 'Matic', status: 'Menunggu konfirmasi' },
  { id: 'lina-open', student_id: 'lina', student_name: 'Lina Ramadhani', enrollment_id: 'lina-matic', instructor_id: 'rina', vehicle_id: 'agya', session_date: yesterday, start_time: '16:00', end_time: '17:00', transmission: 'Matic', status: 'Terkonfirmasi' },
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
    return response.end('<!doctype html><html lang="id"><head><meta charset="utf-8"><link rel="stylesheet" href="/fixture.css"><title>AturSetir</title></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
  }
  const [resource, id] = url.pathname.split('/').slice(5);
  if (request.method === 'PATCH' && resource === 'sessions') {
    const target = rows.find(item => item.id === id);
    if (!target) return send({ error: 'Sesi tidak ditemukan.' }, 404);
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks));
    writes.push({ id, ...body });
    Object.assign(target, body);
    return send(id);
  }
  switch (resource) {
    case 'students': return send(paged(students));
    case 'instructors': return send(instructors);
    case 'vehicles': return send(vehicles);
    case 'packages': return send([bundle]);
    case 'settings': return send(schoolSettings);
    case 'student_enrollments': return send(paged(url.searchParams.get('student_id') === 'lina' ? [linaEnrollment] : []));
    case 'sessions': {
      const from = url.searchParams.get('date_from');
      const through = url.searchParams.get('date_to');
      const visible = rows
        .filter(item => (!from || item.session_date >= from) && (!through || item.session_date <= through))
        .sort((a, b) => a.session_date.localeCompare(b.session_date) || a.start_time.localeCompare(b.start_time));
      return send(paged(visible));
    }
    case 'home': {
      const overdueRows = rows.filter(item => item.session_date < today && ['Menunggu konfirmasi', 'Terkonfirmasi'].includes(item.status));
      const todayRows = rows.filter(item => item.session_date === today).sort((a, b) => a.start_time.localeCompare(b.start_time));
      return send({
        date: today,
        today_count: todayRows.length,
        pending_count: todayRows.filter(item => item.status === 'Menunggu konfirmasi').length,
        overdue_count: overdueRows.length,
        today_sessions: todayRows,
        overdue_sessions: overdueRows,
      });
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
    await wait(280);
    await locator.click();
  };

  await page.goto(origin);
  await page.getByRole('heading', { name: 'Agenda hari ini', exact: true }).waitFor();
  const overdueSection = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Perlu ditindaklanjuti' }) });
  const overdueBtn = overdueSection.getByRole('button', { name: /Lihat jadwal Lina Ramadhani/ });
  await overdueBtn.waitFor();
  await overdueBtn.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(assets, 'beranda.png'), animations: 'disabled', clip: { x: 0, y: 70, width: 700, height: 760 } });

  await page.evaluate(() => {
    const pointer = document.createElement('div');
    pointer.style.cssText = 'position:fixed;top:0;left:0;width:16px;height:16px;border:2px solid #212121;border-radius:50%;background:#ffd21a;pointer-events:none;z-index:10000;opacity:0;transition:transform 140ms ease-out;';
    document.body.append(pointer);
    document.addEventListener('pointermove', event => {
      pointer.style.opacity = '1';
      pointer.style.transform = 'translate3d(' + (event.clientX - 8) + 'px,' + (event.clientY - 8) + 'px,0)';
    });
    document.addEventListener('pointerdown', () => { pointer.style.scale = '.72'; });
    document.addEventListener('pointerup', () => { pointer.style.scale = '1'; });
  });

  await wait(1200);
  mark('clipStart');
  await page.mouse.move(650, 500);
  await wait(2800);

  mark('clickOverdue');
  await click(overdueBtn);

  await page.getByRole('heading', { name: 'Jadwal', exact: true }).waitFor();
  const linaRow = page.locator('.live-agenda article').filter({ hasText: 'Lina Ramadhani' });
  await linaRow.waitFor();
  await wait(550);

  mark('clickEdit');
  await click(linaRow.getByRole('button', { name: 'Ubah', exact: true }));
  const editor = page.getByRole('dialog', { name: 'Ubah sesi latihan' });
  await editor.locator('option[value=lina-matic]').waitFor({ state: 'attached', timeout: 6000 });
  const statusSelect = editor.getByRole('combobox', { name: 'Status sesi', exact: true });
  const editorBox = await editor.boundingBox();
  const statusBox = await statusSelect.boundingBox();
  const saveBox = await editor.getByRole('button', { name: 'Simpan', exact: true }).boundingBox();
  assert.ok(editorBox.y >= 0 && editorBox.y + editorBox.height <= viewport.height);
  assert.ok(statusBox.y >= editorBox.y && statusBox.y + statusBox.height <= editorBox.y + editorBox.height);
  assert.ok(saveBox.y >= editorBox.y && saveBox.y + saveBox.height <= editorBox.y + editorBox.height);
  await wait(380);
  await statusSelect.hover();
  await wait(280);
  await statusSelect.selectOption('Selesai');
  await page.mouse.move(680, 850);
  await page.screenshot({ path: path.join(assets, 'status.png'), animations: 'disabled' });
  await wait(550);

  mark('clickSave');
  await click(editor.getByRole('button', { name: 'Simpan', exact: true }));
  await editor.waitFor({ state: 'hidden' });
  await linaRow.getByText('Selesai', { exact: true }).waitFor();
  assert.equal(await linaRow.getByRole('button', { name: 'Ubah' }).count(), 0, 'final session must be locked without Ubah button');
  assert.equal(writes.length, 1);
  assert.equal(writes[0].status, 'Selesai');
  mark('savedLocked');

  timing.linaSavedBox = await linaRow.boundingBox();
  await page.mouse.move(680, 850);
  await page.screenshot({ path: path.join(assets, 'saved.png'), animations: 'disabled' });
  await wait(8000);
  mark('clipEnd');

  assert.deepEqual(errors, []);
  const rawVideo = page.video();
  await context.close();
  const webmPath = path.join(assets, 'workspace.webm');
  await rawVideo.saveAs(webmPath);

  execFileSync(ffmpegBin, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-ss', String(Math.max(0, timing.clipStart - 0.1)),
    '-t', '14.5',
    '-i', webmPath,
    '-vf', 'crop=700:760:0:70,scale=768:834:flags=lanczos',
    '-c:v', 'libx264', '-crf', '15', '-preset', 'fast',
    '-pix_fmt', 'yuv420p', '-r', '30', '-g', '15', '-an',
    path.join(assets, 'followup.mp4'),
  ]);

  await writeFile(path.join(assets, 'timing.json'), JSON.stringify(timing, null, 2));
  console.log(JSON.stringify(timing));
} finally {
  await browser.close();
  server.close();
}
