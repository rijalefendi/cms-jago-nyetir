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
    sourcefile: 'sisa-sesi-fixture.tsx',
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
      'createRoot(document.querySelector("#root")).render(<LiveApp school={school} userEmail="admin@cakrawala.id" api={api} initialPage="students" onNavigate={() => {}} loggingOut={false} onLogout={() => {}} progress={progress} markProgress={() => {}} />);',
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
  { id: 'raka', name: 'Raka Mahendra', phone: '0811-4490-3312', status: 'Aktif', active: true },
];
const bundle = {
  id: 'matic',
  name: 'Paket Matic 6 Pertemuan',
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
const sessions = [
  { id: 's1', student_id: 'ayu', enrollment_id: 'ayu-matic', session_date: '2026-11-18', start_time: '15:00', end_time: '16:00', transmission: 'Matic', status: 'Selesai' },
  { id: 's2', student_id: 'ayu', enrollment_id: 'ayu-matic', session_date: '2026-11-20', start_time: '15:00', end_time: '16:00', transmission: 'Matic', status: 'Selesai' },
  { id: 's3', student_id: 'ayu', enrollment_id: 'ayu-matic', session_date: '2026-11-22', start_time: '10:00', end_time: '11:00', transmission: 'Matic', status: 'Dibatalkan', cancellation_party: 'student', cancellation_note: 'Ada rapat mendadak' },
  { id: 's4', student_id: 'ayu', enrollment_id: 'ayu-matic', session_date: '2026-11-25', start_time: '17:00', end_time: '18:00', transmission: 'Matic', status: 'Terkonfirmasi' },
];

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
  const [resource] = url.pathname.split('/').slice(5);
  switch (resource) {
    case 'students': return send(paged(students));
    case 'packages': return send([bundle]);
    case 'student_enrollments': return send(paged(url.searchParams.get('student_id') === 'ayu' ? [enrollment] : []));
    case 'sessions': return send(paged(sessions));
    default:
      errors.push(url.pathname);
      return send({ error: 'Data contoh tidak tersedia.' }, 404);
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const viewport = { width: 1200, height: 780 };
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

  await page.goto(origin);
  await page.getByRole('heading', { name: 'Murid', exact: true }).waitFor();
  const detailBtn = page.getByRole('button', { name: 'Lihat detail Ayu Pratiwi', exact: true });
  await detailBtn.waitFor();
  await page.screenshot({ path: path.join(assets, 'murid-list.png'), animations: 'disabled' });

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
  await page.mouse.move(780, 290);
  await wait(250);
  await detailBtn.hover();
  await wait(320);
  mark('openClick');
  await detailBtn.click();

  const detail = page.getByRole('dialog', { name: 'Ayu Pratiwi' });
  await detail.getByText('Belum dijadwalkan:', { exact: false }).waitFor();
  await detail.getByText('Catatan: Ada rapat mendadak', { exact: true }).waitFor();
  for (const [label, value] of [['Selesai:', '2/6'], ['Terjadwal belum selesai:', '1'], ['Belum dijadwalkan:', '3']]) {
    const field = detail.locator('.detail-row').filter({ has: page.getByText(label, { exact: true }) });
    assert.equal(await field.locator('strong').innerText(), value);
  }
  mark('modalLoaded');

  const selesaiRow = detail.locator('.detail-row').filter({ has: page.getByText('Selesai:', { exact: true }) });
  const belumRow = detail.locator('.detail-row').filter({ has: page.getByText('Belum dijadwalkan:', { exact: true }) });
  timing.selesaiBox = await selesaiRow.boundingBox();
  timing.belumBox = await belumRow.boundingBox();

  await page.mouse.move(930, 440);
  await wait(5200);

  mark('scrollStart');
  await detail.evaluate(el => {
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  });
  await wait(800);
  const cancelItem = detail.locator('.student-session-history li').filter({ hasText: 'Ada rapat mendadak' });
  timing.cancelBox = await cancelItem.boundingBox();
  timing.historyListBox = await detail.locator('.student-session-history').boundingBox();
  await wait(6200);
  mark('clipEnd');

  assert.deepEqual(errors, []);
  const rawVideo = page.video();
  await context.close();
  const webmPath = path.join(assets, 'workspace.webm');
  await rawVideo.saveAs(webmPath);

  execFileSync(ffmpegBin, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-ss', String(Math.max(0, timing.clipStart - 0.1)),
    '-t', '13.5',
    '-i', webmPath,
    '-c:v', 'libx264', '-crf', '15', '-preset', 'fast',
    '-pix_fmt', 'yuv420p', '-r', '30', '-g', '15', '-an',
    path.join(assets, 'murid.mp4'),
  ]);

  await writeFile(path.join(assets, 'timing.json'), JSON.stringify(timing, null, 2));
  console.log(JSON.stringify(timing));
} finally {
  await browser.close();
  server.close();
}
