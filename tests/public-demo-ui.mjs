import assert from "node:assert/strict";
import { fixture, tick, waitFor } from "./auth-fixture.mjs";

const f = fixture({ production: true, url: "http://localhost/demo/home" });
try {
  await waitFor(() =>
    f.document.querySelector('[data-react-page="OverviewPage"]'),
  );
  await tick();
  assert.ok(
    f.document.querySelector(".home-work"),
    "public demo uses the live home with follow-up sessions",
  );
  assert.match(
    f.document.getElementById("main").textContent,
    /Perlu ditindaklanjuti/,
  );
  assert.match(f.document.querySelector(".demo-banner").textContent, /owner/i);
  f.document.querySelector('#sidebar [data-page="jadwal"]').click();
  await waitFor(() =>
    f.document.querySelector('[aria-label="Filter tanggal jadwal"]'),
  );
  assert.equal(f.document.querySelector(".week-grid"), null);
  assert.ok(
    [
      ...f.document.querySelector('[aria-label="Filter status jadwal"]')
        .options,
    ].some((o) => o.value === "Tidak hadir"),
  );
  f.document.querySelector('#sidebar [data-page="paket"]').click();
  await waitFor(() => f.document.querySelector(".package-panel tbody tr"));
  assert.equal(
    f.document.querySelector('.package-panel [aria-label^="Hapus"]'),
    null,
  );
  assert.match(
    f.document.querySelector(".package-panel thead").textContent,
    /Transmisi.*Durasi/,
  );
  f.document.querySelector('#sidebar [data-page="murid"]').click();
  await waitFor(() => f.document.querySelector(".student-panel tbody tr"));
  assert.equal(
    f.document
      .querySelector(".student-panel thead")
      .textContent.includes("Progres"),
    false,
  );
  f.document.querySelector('[data-action="add-student"]').click();
  await waitFor(() => f.document.querySelector('[data-form="save-student"]'));
  const form = f.document.querySelector('[data-form="save-student"]');
  assert.equal(form.elements.namedItem("total"), null);
  form.elements.namedItem("name").value = "Murid Demo Baru";
  form.dispatchEvent(
    new f.dom.window.Event("submit", { bubbles: true, cancelable: true }),
  );
  await waitFor(() =>
    f.document
      .querySelector('[role="dialog"]')
      ?.textContent.includes("Murid berhasil"),
  );
  [...f.document.querySelectorAll('[role="dialog"] button')]
    .find((b) => b.textContent === "Tambah paket")
    .click();
  await waitFor(() =>
    f.document.querySelector('[aria-controls="student-purchase-content"]'),
  );
  await waitFor(() => f.document.querySelector("#student-package"));
  const select = f.document
    .querySelector("#student-package")
    .closest(".search-select")
    .querySelector("select");
  select.value = select.querySelectorAll("option")[1].value;
  select.dispatchEvent(new f.dom.window.Event("change", { bubbles: true }));
  await tick();
  f.document
    .querySelector(".student-purchase")
    .dispatchEvent(
      new f.dom.window.Event("submit", { bubbles: true, cancelable: true }),
    );
  await waitFor(() => f.document.querySelector(".student-purchase-success"));
  [...f.document.querySelectorAll(".student-purchase-success button")]
    .find((b) => b.textContent === "Buat jadwal")
    .click();
  await waitFor(() => f.document.querySelector("#live-session-end"));
  await waitFor(
    () => f.document.querySelector('[name="enrollment_id"]')?.value,
  );
  assert.equal(f.dom.window.location.pathname, "/demo/sessions");
  assert.ok(f.document.querySelector("#live-session-end").readOnly);
  assert.match(
    f.document.querySelector('[role="dialog"]').textContent,
    /Mengikuti durasi paket/,
  );
  const schedule = f.document.querySelector("form");
  const enrollmentId = schedule.elements.enrollment_id.value;
  schedule.elements.session_date.value = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Makassar",
  }).format(new Date());
  Object.getOwnPropertyDescriptor(
    f.dom.window.HTMLInputElement.prototype,
    "value",
  ).set.call(schedule.elements.start_time, "17:00");
  schedule.elements.start_time.dispatchEvent(
    new f.dom.window.Event("input", { bubbles: true }),
  );
  for (const name of ["instructor_id", "vehicle_id"]) {
    await waitFor(() => schedule.elements[name].options.length > 1);
    schedule.elements[name].value = schedule.elements[name].options[1].value;
    schedule.elements[name].dispatchEvent(
      new f.dom.window.Event("change", { bubbles: true }),
    );
  }
  await tick();
  assert.equal(schedule.elements.end_time.value, "18:00");
  schedule.dispatchEvent(
    new f.dom.window.Event("submit", { bubbles: true, cancelable: true }),
  );
  await waitFor(() => !f.document.querySelector('[role="dialog"]'));
  const scheduled = JSON.parse(
    f.dom.window.sessionStorage.getItem("driving-school-demo-v2:radja"),
  ).sessions.find((s) => s.enrollment_id === enrollmentId);
  assert.equal(scheduled.start_time, "17:00");
  assert.equal(scheduled.end_time, "18:00");
  f.document.querySelector('#sidebar [data-page="pengaturan"]').click();
  await waitFor(() => f.document.querySelector(".school-profile"));
  const settings = f.document.querySelector(".school-profile");
  settings.elements.namedItem("name").value = "Sekolah Setelah Diubah";
  settings.dispatchEvent(
    new f.dom.window.Event("submit", { bubbles: true, cancelable: true }),
  );
  await waitFor(
    () =>
      f.document.querySelector(".sidebar-school-name").textContent ===
      "Sekolah Setelah Diubah",
  );
  assert.equal(
    f.document.querySelector(".topbar-school").textContent,
    "Sekolah Setelah Diubah",
  );
  await waitFor(() =>
    f.document
      .querySelector(".school-profile")
      ?.parentElement.textContent.includes("Perubahan demo berhasil"),
  );
  f.document.querySelector('#sidebar [data-page="murid"]').click();
  await waitFor(() =>
    f.document
      .querySelector(".student-panel tbody")
      ?.textContent.includes("Murid Demo Baru"),
  );
  f.document.querySelector('[data-action="reset-demo"]').click();
  await waitFor(() => f.document.querySelector('[data-action="do-reset"]'));
  f.document.querySelector('[data-action="do-reset"]').click();
  await waitFor(() => !f.document.querySelector('[role="alertdialog"]'));
  await waitFor(() => f.document.querySelector(".student-panel tbody"));
  assert.equal(
    f.document
      .querySelector(".student-panel tbody")
      .textContent.includes("Murid Demo Baru"),
    false,
    "reset refreshes the current live component",
  );
  assert.equal(
    f.document.querySelector(".sidebar-school-name").textContent,
    "lancarjaya",
  );
  f.document.querySelector('[data-action="demo-login"]').click();
  await waitFor(() => f.document.querySelector("h1")?.textContent === "Masuk");
  f.dom.window.history.back();
  await waitFor(() => f.document.querySelector(".student-panel tbody"));
  assert.equal(f.dom.window.location.pathname, "/demo/students");
  assert.equal(
    f.calls.length,
    0,
    "trying the complete demo never calls the real API",
  );
  assert.equal(f.dom.window.localStorage.length, 0);
  assert.deepEqual(f.errors, []);
} finally {
  f.close();
}
console.log("Public demo UI passed");
