import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(folder, '../..');
const shortAssets = path.resolve(folder, '../atursetir-pindah-jadwal/assets');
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
    sourcefile: 'video-fixture.tsx',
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
  name: 'Paket Matic 6 Pertemuan',
  normal_price: 650000,
  total_sessions: 6,
  transmission: 'Matic',
  session_duration_minutes: 60,
  active: true,
};
const enrollmentsByStudent = {
  ayu: [{ ...bundle, id: 'ayu-matic', student_id: 'ayu', package_name: bundle.name, agreed_price: bundle.normal_price, completed_sessions: 2, scheduled_sessions: 1, remaining_sessions: 3, status: 'Aktif' }],
  bima: [{ ...bundle, id: 'bima-matic', student_id: 'bima', package_name: bundle.name, agreed_price: bundle.normal_price, completed_sessions: 1, scheduled_sessions: 1, remaining_sessions: 4, status: 'Aktif' }],
  lina: [{ ...bundle, id: 'lina-matic', student_id: 'lina', package_name: bundle.name, agreed_price: bundle.normal_price, completed_sessions: 3, scheduled_sessions: 2, remaining_sessions: 1, status: 'Aktif' }],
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
const row = (id, student_id, instructor_id, vehicle_id, day, start, end, status) => ({
  id,
  student_id,
  student_name: students.find(x => x.id === student_id).name,
  enrollment_id: student_id + '-matic',
  instructor_id,
  vehicle_id,
  session_date: day,
  start_time: start,
  end_time: end,
  transmission: 'Matic',
  status,
});
const rows = [
  row('ayu-next', 'ayu', 'rina', 'brio', today, '15:00', '16:00', 'Terkonfirmasi'),
  row('bima-next', 'bima', 'dedi', 'brio', today, '16:00', '17:00', 'Terkonfirmasi'),
  row('lina-next', 'lina', 'dedi', 'agya', today, '18:00', '19:00', 'Menunggu konfirmasi'),
  row('lina-open', 'lina', 'rina', 'agya', yesterday, '16:00', '17:00', 'Terkonfirmasi'),
  row('ayu-done-2', 'ayu', 'rina', 'brio', '2026-11-20', '15:00', '16:00', 'Selesai'),
  row('ayu-done-1', 'ayu', 'rina', 'brio', '2026-11-18', '15:00', '16:00', 'Selesai'),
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
  if (request.method !== 'GET') {
    errors.push(request.method + ' ' + url.pathname);
    return send({ error: 'Aksi fixture tidak tersedia.' }, 404);
  }
  switch (resource) {
    case 'students':
      return send(paged(students));
    case 'instructors':
      return send(instructors);
    case 'vehicles':
      return send(vehicles);
    case 'packages':
      return send([bundle]);
    case 'settings':
      return send(schoolSettings);
    case 'student_enrollments':
      return send(paged(enrollmentsByStudent[url.searchParams.get('student_id')] || []));
    case 'sessions': {
      const student = url.searchParams.get('student_id');
      const from = url.searchParams.get('date_from');
      const through = url.searchParams.get('date_to');
      const visible = rows
        .filter(item => (!student || item.student_id === student) && (!from || item.session_date >= from) && (!through || item.session_date <= through))
        .sort((left, right) => left.session_date.localeCompare(right.session_date) || left.start_time.localeCompare(right.start_time));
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
  const shot = name => page.screenshot({ path: path.join(assets, name + '.png'), animations: 'disabled' });
  const click = async locator => {
    await locator.hover();
    await wait(280);
    await locator.click();
  };

  await page.goto(origin);
  await page.getByRole('heading', { name: 'Jadwal', exact: true }).waitFor();
  // Verify updated sidebar items are present
  await page.locator('#sidebar').getByText('Staf', { exact: true }).waitFor();
  await page.locator('#sidebar').getByText('Bantuan & Masukan', { exact: true }).waitFor();
  await page.locator('#sidebar').getByText('Kursus Mengemudi Cakrawala', { exact: true }).waitFor();

  const ayu = page.locator('.live-agenda article').filter({ hasText: 'Ayu Pratiwi' });
  await ayu.waitFor();
  await page.getByText('Bima Saputra', { exact: true }).waitFor();

  // Screenshot clean opening state before cursor appears
  await shot('jadwal');

  await page.evaluate(() => {
    const pointer = document.createElement('div');
    pointer.style.cssText = 'position:fixed;top:0;left:0;width:16px;height:16px;border:2px solid #212121;border-radius:50%;background:#ffd21a;pointer-events:none;z-index:10000;opacity:0;transition:transform 140ms ease-out;';
    document.body.append(pointer);
    const move = event => {
      pointer.style.opacity = '1';
      pointer.style.transform = 'translate3d(' + (event.clientX - 8) + 'px,' + (event.clientY - 8) + 'px,0)';
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerdown', () => { pointer.style.scale = '.72'; });
    document.addEventListener('pointerup', () => { pointer.style.scale = '1'; });
  });

  // === SCENE 1: JADWAL (19s window) ===
  mark('jadwalStart');
  await wait(3600);
  mark('jadwalOpenClick');
  await click(ayu.getByRole('button', { name: 'Ubah', exact: true }));
  const editor = page.getByRole('dialog', { name: 'Ubah sesi latihan' });
  await editor.locator('option[value=ayu-matic]').waitFor({ state: 'attached', timeout: 6000 });
  const hour = editor.getByRole('combobox', { name: 'Jam mulai: jam', exact: true });
  await wait(450);
  await hour.hover();
  await wait(450);
  await hour.fill('16');
  await editor.getByRole('heading', { name: 'Ubah sesi latihan' }).click();
  await wait(850);
  await click(editor.getByRole('button', { name: 'Simpan', exact: true }));
  await editor.getByText(/Honda Brio 01 sudah terjadwal/).waitFor();
  assert.equal(writes.length, 0, 'conflict rejected by product UI before submitting');
  mark('bentrok');
  await shot('bentrok');

  await wait(4800);
  mark('jadwalRetryStart');
  await hour.hover();
  await wait(320);
  await hour.fill('17');
  await editor.getByRole('heading', { name: 'Ubah sesi latihan' }).click();
  await wait(800);
  await click(editor.getByRole('button', { name: 'Simpan', exact: true }));
  await editor.waitFor({ state: 'hidden' });
  await ayu.locator('.agenda-time').filter({ hasText: /^17:00/ }).waitFor();
  assert.equal(writes.length, 1);
  assert.equal(writes[0].start_time, '17:00');
  assert.equal(writes[0].end_time, '18:00');
  mark('tersimpan');
  await shot('tersimpan');

  // Measure exact bounding box of the saved 17:00 Ayu Pratiwi row for highlight alignment
  const ayuBox = await ayu.boundingBox();
  timing.ayuRowBox = ayuBox;
  await wait(5200);
  mark('jadwalEnd');

  // Wait for toast to clear before switching scene
  await page.evaluate(() => {
    const toast = document.querySelector('.toast');
    if (toast) toast.classList.remove('show');
  });

  // === SCENE 2: DETAIL MURID (12s window, starts AFTER fully loaded) ===
  await page.locator('#sidebar').getByRole('button', { name: 'Murid', exact: true }).click();
  await page.getByRole('button', { name: 'Lihat detail Ayu Pratiwi', exact: true }).click();
  const detail = page.getByRole('dialog', { name: 'Ayu Pratiwi' });
  await detail.getByText('0812-4210-8890', { exact: true }).waitFor();
  await detail.getByText('Belum dijadwalkan:', { exact: false }).waitFor();
  for (const [label, value] of [['Selesai:', '2/6'], ['Terjadwal belum selesai:', '1'], ['Belum dijadwalkan:', '3']]) {
    const field = detail.locator('.detail-row').filter({ has: page.getByText(label, { exact: true }) });
    assert.equal(await field.locator('strong').innerText(), value);
  }
  await detail.getByText('2026-11-25 · 17:00–18:00', { exact: true }).waitFor();
  // Move pointer calmly off-center before recording Scene 2 window
  await page.mouse.move(1140, 720);
  await wait(250);

  mark('muridStart');
  await shot('murid');
  await wait(5200);
  mark('muridScroll');
  await detail.evaluate(element => {
    element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
  });
  await wait(750);
  await shot('riwayat');
  await wait(6400);
  mark('muridEnd');

  // === SCENE 3: BERANDA BARU -> KLIK SESI LEWAT -> TANDAI SELESAI (14s window) ===
  await page.keyboard.press('Escape');
  await detail.waitFor({ state: 'hidden' });
  await page.locator('#sidebar').getByRole('button', { name: 'Beranda', exact: true }).click();
  await page.getByRole('heading', { name: 'Agenda hari ini', exact: true }).waitFor();
  const overdueSection = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Perlu ditindaklanjuti' }) });
  const overdueButton = overdueSection.getByRole('button', { name: /Lihat jadwal Lina Ramadhani/ });
  await overdueButton.waitFor();
  const ordered = (await page.locator('.home-work section').first().getByRole('button').allTextContents()).join(' ');
  assert.ok(ordered.includes('Bima Saputra') && ordered.includes('Ayu Pratiwi') && ordered.indexOf('Bima Saputra') < ordered.indexOf('Ayu Pratiwi'));
  await page.mouse.move(980, 520);
  await wait(250);

  mark('berandaStart');
  await shot('beranda');
  await wait(3800);
  mark('berandaClickOverdue');
  await click(overdueButton);

  // Lands on Jadwal filtered to 24 Nov 2026
  await page.getByRole('heading', { name: 'Jadwal', exact: true }).waitFor();
  const linaRow = page.locator('.live-agenda article').filter({ hasText: 'Lina Ramadhani' });
  await linaRow.waitFor();
  await wait(700);
  await click(linaRow.getByRole('button', { name: 'Ubah', exact: true }));

  const linaEditor = page.getByRole('dialog', { name: 'Ubah sesi latihan' });
  await linaEditor.locator('option[value=lina-matic]').waitFor({ state: 'attached', timeout: 6000 });
  const statusSelect = linaEditor.getByRole('combobox', { name: 'Status sesi', exact: true });
  await wait(400);
  await statusSelect.hover();
  await wait(300);
  await statusSelect.selectOption('Selesai');
  await wait(550);
  await click(linaEditor.getByRole('button', { name: 'Simpan', exact: true }));
  await linaEditor.waitFor({ state: 'hidden' });
  await linaRow.getByText('Selesai', { exact: true }).waitFor();
  assert.equal(writes.length, 2);
  assert.equal(writes[1].id, 'lina-open');
  assert.equal(writes[1].status, 'Selesai');
  mark('berandaDone');
  await shot('beranda-selesai');
  await wait(4400);
  mark('berandaEnd');

  assert.deepEqual(errors, []);
  const rawVideo = page.video();
  await context.close();
  const workspaceWebm = path.join(assets, 'workspace.webm');
  await rawVideo.saveAs(workspaceWebm);

  // Slice clean H.264 30fps clips for HyperFrames scenes
  const sliceClip = (outName, startSec, durationSec) => {
    execFileSync(ffmpegBin, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-ss', String(startSec),
      '-t', String(durationSec),
      '-i', workspaceWebm,
      '-c:v', 'libx264', '-crf', '15', '-preset', 'fast',
      '-pix_fmt', 'yuv420p', '-r', '30', '-g', '15', '-an',
      path.join(assets, outName),
    ]);
  };

  sliceClip('jadwal.mp4', timing.jadwalStart, 19.5);
  sliceClip('murid.mp4', timing.muridStart, 12.2);
  sliceClip('beranda.mp4', timing.berandaStart, 14.2);

  // Sync updated jadwal assets to the short 14s video project as well
  if (existsSync(shortAssets)) {
    await copyFile(path.join(assets, 'jadwal.png'), path.join(shortAssets, 'jadwal.png'));
    await copyFile(path.join(assets, 'jadwal.mp4'), path.join(shortAssets, 'jadwal.mp4'));
  }

  // Relative offsets inside each sliced clip
  timing.clips = {
    jadwal: {
      openClick: Number((timing.jadwalOpenClick - timing.jadwalStart).toFixed(3)),
      bentrok: Number((timing.bentrok - timing.jadwalStart).toFixed(3)),
      retryStart: Number((timing.jadwalRetryStart - timing.jadwalStart).toFixed(3)),
      tersimpan: Number((timing.tersimpan - timing.jadwalStart).toFixed(3)),
    },
    murid: {
      scroll: Number((timing.muridScroll - timing.muridStart).toFixed(3)),
    },
    beranda: {
      clickOverdue: Number((timing.berandaClickOverdue - timing.berandaStart).toFixed(3)),
      done: Number((timing.berandaDone - timing.berandaStart).toFixed(3)),
    },
  };

  await writeFile(path.join(assets, 'timing.json'), JSON.stringify(timing, null, 2));
  console.log(JSON.stringify({ clips: timing.clips, ayuRowBox: timing.ayuRowBox, writesCount: writes.length }));
} finally {
  await browser.close();
  server.close();
}
