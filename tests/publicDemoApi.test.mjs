import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicDemoApi, publicDemoKey } from '../src/publicDemoApi.mjs';
import { demoSchools } from '../src/demoStore.mjs';

const setup = () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const demo = createPublicDemoApi(storage, demoSchools[0]);
  return { ...demo, storage };
};
const session = { student_id: 'S6', enrollment_id: 'E-S6', session_date: '2099-01-05', start_time: '08:00', end_time: '09:00', transmission: 'Matic', instructor_id: 'I2', vehicle_id: 'C3', status: 'Terkonfirmasi' };
const path = '/schools/radja';

test('purchased packages preserve their terms after catalog edits', async () => {
  const { request } = setup();
  const id = await request(`${path}/student_enrollments`, 'POST', { student_id: 'S6', package_id: 'P1-Matic' });
  await request(`${path}/packages/P1-Matic`, 'PATCH', { normal_price: 900000, total_sessions: 20, session_duration_minutes: 90 });
  const { items } = await request(`${path}/student_enrollments?student_id=S6`);
  assert.deepEqual([items.find(e => e.id === id).agreed_price, items.find(e => e.id === id).total_sessions, items.find(e => e.id === id).session_duration_minutes], [400000, 4, 60]);
});

test('saved operating hours reject outside-hours and closed-weekend sessions', async () => {
  const { request } = setup();
  await request(`${path}/settings`, 'PUT', { name: 'Sekolah Baru', location: 'Jakarta', timezone: 'Asia/Jakarta', weekday: { open: '12:00', close: '13:00' }, weekend: { closed: true } });
  assert.equal((await request(`${path}/settings`))[0].name, 'Sekolah Baru');
  await assert.rejects(request(`${path}/sessions`, 'POST', session), /jam operasional/);
  await assert.rejects(request(`${path}/sessions`, 'POST', { ...session, session_date: '2099-01-10', start_time: '12:00', end_time: '13:00' }), /jam operasional/);
  assert.equal(typeof await request(`${path}/sessions`, 'POST', { ...session, start_time: '12:00', end_time: '13:00' }), 'string');
});

test('all dates participate in conflict detection and canceled sessions release quota', async () => {
  const { request } = setup();
  const before = (await request(`${path}/student_enrollments?student_id=S6`)).items[0].remaining_sessions;
  const id = await request(`${path}/sessions`, 'POST', session);
  await assert.rejects(request(`${path}/sessions`, 'POST', { ...session, student_id: 'S1', enrollment_id: 'E-S1' }), /bentrok/);
  const reserved = (await request(`${path}/student_enrollments?student_id=S6`)).items[0];
  assert.equal(reserved.remaining_sessions, before - 1);
  await request(`${path}/sessions/${id}`, 'PATCH', { status: 'Dibatalkan', cancellation_party: 'student' });
  assert.equal((await request(`${path}/student_enrollments?student_id=S6`)).items[0].remaining_sessions, before);
  await assert.rejects(request(`${path}/sessions/${id}`, 'PATCH', { status: 'Terkonfirmasi' }), /final/);
});

test('quota, transmission, duration, and resource history cannot be bypassed', async () => {
  const { request } = setup();
  await assert.rejects(request(`${path}/sessions`, 'POST', { ...session, end_time: '10:00' }), /durasi/);
  await assert.rejects(request(`${path}/sessions`, 'POST', { ...session, vehicle_id: 'C2' }), /sesuai paket/);
  await assert.rejects(request(`${path}/instructors/I1`, 'DELETE'), /Riwayat/);
  await assert.rejects(request(`${path}/vehicles/C1`, 'PATCH', { active: false }), /sesi mendatang/);
  const enrollment = (await request(`${path}/student_enrollments?student_id=S6`)).items[0];
  for (let i = 0; i < enrollment.remaining_sessions; i++) await request(`${path}/sessions`, 'POST', { ...session, session_date: `2099-01-${String(i + 5).padStart(2, '0')}` });
  await assert.rejects(request(`${path}/sessions`, 'POST', { ...session, session_date: '2099-02-05' }), /Kuota/);
});

test('demo data persists by school and reset restores only the selected school', async () => {
  const { request, storage, reset } = setup();
  const other = createPublicDemoApi(storage, demoSchools[1]);
  await request(`${path}/students`, 'POST', { name: 'Murid A' });
  await other.request('/schools/demo-b/students', 'POST', { name: 'Murid B' });
  assert.equal(createPublicDemoApi(storage, demoSchools[0]).load().students[0].name, 'Murid A');
  reset();
  assert.equal((await request(`${path}/students`)).items.some(s => s.name === 'Murid A'), false);
  assert.equal(other.load().students[0].name, 'Murid B');
  await assert.rejects(request('/schools/demo-b/students'), /Sekolah demo/);
});

test('corrupt data recovers and failed writes leave the saved data intact', async () => {
  const { request, storage, load } = setup();
  storage.setItem(publicDemoKey('radja'), '{broken');
  assert.equal(load().students.length, 6);
  await request(`${path}/students`, 'POST', { name: 'Tersimpan' });
  const raw = storage.getItem(publicDemoKey('radja'));
  storage.setItem = () => { throw Error('QuotaExceededError'); };
  await assert.rejects(request(`${path}/students`, 'POST', { name: 'Gagal' }), /Gagal menyimpan demo/);
  assert.equal(storage.getItem(publicDemoKey('radja')), raw);
});
