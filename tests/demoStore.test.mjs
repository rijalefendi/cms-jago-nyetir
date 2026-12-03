import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoStore, getDemoStorage, isPublicDemoPath } from '../src/demoStore.mjs';
import { seed, isoDay } from '../src/seed.mjs';

test('school dates follow all three Indonesian time zones around midnight', () => {
  const instant = new Date('2026-11-30T16:30:00Z');
  assert.equal(isoDay(instant, 'Asia/Jakarta'), '2026-11-30');
  assert.equal(isoDay(instant, 'Asia/Makassar'), '2026-12-01');
  assert.equal(isoDay(instant, 'Asia/Jayapura'), '2026-12-01');
  assert.equal(isoDay(new Date('2026-11-30T15:30:00Z'), 'Asia/Jayapura'), '2026-12-01');
  assert.equal(isoDay(new Date('2026-11-30T15:30:00Z'), 'Asia/Makassar'), '2026-11-30');
});

test('older demo records gain packages without losing students or their session allowance', () => {
  const old = seed();
  delete old.packages;
  old.students.forEach(student => { delete student.packageId; });
  old.students[0].total = 9;
  const store = createDemoStore({ getItem: () => JSON.stringify(old) });
  const data = store.load('school', seed);
  assert.equal(data.packages.length, 3);
  assert.equal(data.students[0].packageId, 'P2');
  assert.equal(data.students[0].total, 9);
  assert.deepEqual(data.sessions, old.sessions);
});

test('demo records remain separate by school', async () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const store = createDemoStore(storage);
  const fixture = () => ({ leads: [], students: [], sessions: [], instructors: [], cars: [] });
  await store.save('one', { ...fixture(), students: [{ id: 'S1' }] });
  assert.equal((await store.load('one', fixture)).students.length, 1);
  assert.equal((await store.load('two', fixture)).leads.length, 0);
  await store.reset('one');
  assert.equal((await store.load('one', fixture)).leads.length, 0);
});

test('corrupt demo data falls back to fixture', async () => {
  const store = createDemoStore({ getItem: () => '{bad', setItem() {}, removeItem() {} });
  assert.deepEqual(await store.load('school', () => ({ fixture: true })), { fixture: true });
});


test('v1 ignores removed fields without resetting other saved data', () => {
  const old = seed();
  old.leads = [{ id: 'old-lead' }]; old.cars[0].image = 'old-photo';
  old.packages[0].discount_price = 1; old.packages[0].start_discount = '2026-01-01'; old.packages[0].end_discount = '2026-12-31';
  const data = createDemoStore({ getItem: () => JSON.stringify(old) }).load('school', seed);
  assert.equal(data.leads.length, 0);
  assert.equal(data.cars[0].image, undefined);
  assert.equal(data.packages[0].discount_price, undefined);
  assert.deepEqual(data.students, old.students);
  assert.deepEqual(data.sessions, old.sessions);
});

test('public /demo routes select sessionStorage while other paths keep localStorage', () => {
  const local = { kind: 'local' }, session = { kind: 'session' };
  assert.equal(isPublicDemoPath('/demo'), true);
  assert.equal(isPublicDemoPath('/demo/sessions'), true);
  assert.equal(isPublicDemoPath('/demo-other'), false);
  assert.equal(getDemoStorage({ location: { pathname: '/demo/home' }, localStorage: local, sessionStorage: session }), session);
  assert.equal(getDemoStorage({ location: { pathname: '/dashboard/home' }, localStorage: local, sessionStorage: session }), local);
});
