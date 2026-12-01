import assert from 'node:assert/strict';
import { fixture, response, school, session, tick, waitFor } from './auth-fixture.mjs';

const fill = (f, name, value) => {
  const el = f.document.querySelector(`[data-form="support-feedback"] [name="${name}"]`);
  const proto = el.tagName === 'TEXTAREA' ? f.dom.window.HTMLTextAreaElement.prototype : f.dom.window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new f.dom.window.Event('input', { bubbles: true }));
};
const send = f => f.document.querySelector('[data-form="support-feedback"]').dispatchEvent(new f.dom.window.Event('submit', { bubbles: true, cancelable: true }));
const open = async f => { await waitFor(() => f.document.querySelector('[data-action="open-support"]')); await tick(); await tick(); f.document.querySelector('[data-action="open-support"]').click(); await waitFor(() => f.document.querySelector('[data-form="support-feedback"]')); };

for (const schools of [[], [{ ...school, setup_complete: false }], [{ ...school, role: 'staff' }], [school]]) {
  let finish;
  const f = fixture({ initial: session(), fetch: async (url) => url.endsWith('/support-feedback') ? new Promise(resolve => { finish = resolve; }) : response(url.endsWith('/schools') ? schools : []) });
  await open(f);
  send(f);
  await waitFor(() => f.document.querySelector('[name="subject"][aria-invalid="true"]'));
  assert.equal(f.calls.filter(([url]) => url.endsWith('/support-feedback')).length, 0);
  fill(f, 'subject', 'Tidak bisa simpan'); fill(f, 'message', 'Tombol simpan terus memuat');
  await waitFor(() => f.document.querySelector('[name="message"]').value === 'Tombol simpan terus memuat');
  send(f); send(f);
  await waitFor(() => finish);
  const calls = f.calls.filter(([url]) => url.endsWith('/support-feedback'));
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1].headers.Authorization, 'Bearer token-a');
  assert.deepEqual(JSON.parse(calls[0][1].body), { category: 'bug', subject: 'Tidak bisa simpan', message: 'Tombol simpan terus memuat', page: !schools.length || !schools[0].setup_complete ? 'Pengaturan Sekolah' : 'Beranda' });
  finish({ ok: true, status: 201, text: async () => { throw Error('body unavailable'); } });
  await waitFor(() => /sudah diterima/i.test(f.document.body.textContent));
  f.close();
}

for (const [result, message] of [[() => response({}, 429), /coba lagi nanti/i], [() => { throw Error('offline'); }, /belum pasti/i], [() => response({}, 401), /masuk ulang/i], [() => response({}, 403), /verifikasi/i], [() => response({}, 400), /input/i], [() => response({}, 500), /gagal/i], [() => response({}, 502), /gagal/i]]) {
  const f = fixture({ initial: session(), fetch: async url => url.endsWith('/support-feedback') ? result() : response(url.endsWith('/schools') ? [school] : []) });
  await open(f); fill(f, 'subject', 'Tidak bisa simpan'); fill(f, 'message', 'Tombol simpan terus memuat');
  await waitFor(() => f.document.querySelector('[name="message"]').value === 'Tombol simpan terus memuat'); send(f);
  await waitFor(() => message.test(f.document.querySelector('[role="dialog"]').textContent));
  assert.equal(f.document.querySelector('[name="message"]').value, 'Tombol simpan terus memuat');
  f.close();
}

const demo = fixture({ initial: session(), preview: true });
await open(demo); fill(demo, 'subject', 'Tidak bisa simpan'); fill(demo, 'message', 'Tombol simpan terus memuat');
await waitFor(() => demo.document.querySelector('[name="message"]').value === 'Tombol simpan terus memuat'); send(demo);
await waitFor(() => /simulasi/i.test(demo.document.querySelector('[role="dialog"]').textContent));
assert.equal(demo.calls.filter(([url]) => url.endsWith('/support-feedback')).length, 0);
demo.close();
console.log('support UI tests passed');
