import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const dom = new JSDOM(
  '<!doctype html><html><head></head><body><div id="root"></div></body></html>',
  {
    url: "http://localhost/schools/radja/dashboard/home",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  },
);
dom.window.scrollTo = () => {};
dom.window.eval(readFileSync("dist/qa.js", "utf8"));
for (
  let i = 0;
  i < 75 && !dom.window.document.querySelector("[data-react-page]");
  i++
) {
  await new Promise((resolve) => setTimeout(resolve, 40));
}
const { document, Event, MouseEvent } = dom.window;
const tick = (ms = 25) => new Promise((resolve) => setTimeout(resolve, ms));
const editInput = (input, value) => {
  Object.getOwnPropertyDescriptor(
    dom.window.HTMLInputElement.prototype,
    "value",
  ).set.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
};
async function checkResourceErrors(form, label) {
  assert.equal(
    form.noValidate,
    true,
    "use inline errors instead of native tooltips",
  );
  const name = form.elements.namedItem("name");
  const transmission = form.elements.namedItem("transmission");
  name.focus();
  transmission.focus();
  await tick();
  assert.equal(
    form.querySelector('[aria-invalid="true"]'),
    null,
    "empty blur stays quiet",
  );
  editInput(name, "x".repeat(71));
  await tick();
  assert.equal(
    name.getAttribute("aria-invalid"),
    "false",
    "first edit stays quiet",
  );
  name.focus();
  transmission.focus();
  await tick();
  assert.equal(
    document.activeElement,
    transmission,
    "blur must not steal focus",
  );
  assert.match(
    document.getElementById(name.getAttribute("aria-describedby")).textContent,
    /maksimal 70 karakter/,
  );
  editInput(name, " ");
  await tick();
  assert.match(
    document.getElementById("f-name-error").textContent,
    new RegExp(`${label} wajib diisi`),
  );
  transmission.dispatchEvent(new Event("change", { bubbles: true }));
  await tick();
  assert.equal(
    name.getAttribute("aria-invalid"),
    "true",
    "another field does not clear this error",
  );
  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await tick();
  assert.equal(document.activeElement, name);
  assert.equal(
    form.querySelector("#modalError"),
    null,
    "no duplicate form-level validation error",
  );
  editInput(name, "Nama valid");
  await tick();
  assert.equal(name.getAttribute("aria-invalid"), "false");
  assert.equal(name.hasAttribute("aria-describedby"), false);
  assert.equal(form.querySelector('[role="alert"]'), null);
}
assert.match(document.getElementById("main").textContent, /Ringkasan/);
assert.equal(
  document.querySelector("[data-react-page]").dataset.reactPage,
  "OverviewPage",
);
document
  .querySelector('[data-page="jadwal"]')
  .dispatchEvent(new MouseEvent("click", { bubbles: true }));
await tick();
assert.equal(
  document.querySelector("[data-react-page]").dataset.reactPage,
  "SchedulePage",
);
assert.match(dom.window.location.pathname, /\/sessions$/);
const picker = document.getElementById("schoolPicker");
const sidebarToggle = document.querySelector(".sidebar-toggle");
assert.ok(document.getElementById("sidebar").contains(sidebarToggle));
assert.equal(sidebarToggle.getAttribute("aria-expanded"), "true");
sidebarToggle.click();
await tick();
assert.equal(sidebarToggle.getAttribute("aria-expanded"), "false");
assert.ok(
  document.querySelector(".app").classList.contains("sidebar-collapsed"),
);
assert.equal(
  document.querySelector('[data-page="dashboard"]').getAttribute("aria-label"),
  "Beranda",
);
sidebarToggle.click();
await tick();
assert.equal(sidebarToggle.getAttribute("aria-expanded"), "true");
assert.equal(document.getElementById("brandWord").textContent, "AturSetir");
assert.equal(
  document.querySelector(".sidebar-school-name").textContent,
  "lancarjaya",
);
assert.ok(
  document.getElementById("sidebar").contains(picker),
  "demo school picker belongs to school context",
);
assert.equal(
  picker.labels[0].querySelector("span").textContent,
  "Sekolah demo",
);
assert.equal(document.querySelector(".topbar .school-picker"), null);
picker.value = "demo-b";
picker.dispatchEvent(new Event("change", { bubbles: true }));
for (
  let i = 0;
  i < 75 &&
  document.querySelector(".sidebar-school-name").textContent !==
    "Sekolah Mengemudi Contoh";
  i++
)
  await tick();
assert.equal(
  document.querySelector(".sidebar-school-name").textContent,
  "Sekolah Mengemudi Contoh",
);
assert.equal(document.getElementById("schoolLocation"), null);
assert.equal(document.getElementById("headerClock"), null);
assert.equal(dom.window.location.pathname, "/dashboard/sessions");
assert.equal(document.querySelector('[data-page="permintaan"]'), null);
picker.value = "radja";
picker.dispatchEvent(new Event("change", { bubbles: true }));
for (
  let i = 0;
  i < 75 &&
  document.querySelector(".sidebar-school-name").textContent !== "lancarjaya";
  i++
)
  await tick();
for (const [page, searchId] of [
  ["murid", "studentSearch"],
  ["instruktur", "instructorSearch"],
  ["mobil", "carSearch"],
  ["paket", "packageSearch"],
]) {
  document.querySelector(`[data-page="${page}"]`).click();
  await tick();
  const rowsBefore = document.querySelectorAll("#main tbody tr").length;
  assert.ok(rowsBefore > 0, `${page} has rows before searching`);
  editInput(document.getElementById(searchId), "zz-no-matching-record-zz");
  await tick();
  assert.equal(
    document.querySelectorAll("#main tbody tr").length,
    0,
    `${page} filters results`,
  );
  const clear = document.querySelector(`[data-clear-search="${searchId}"]`);
  assert.ok(clear, `${page} exposes a clear-search button`);
  assert.equal(clear.type, "button");
  assert.equal(clear.getAttribute("aria-label"), "Hapus pencarian");
  assert.equal(clear.querySelector("use").getAttribute("href"), "#i-x");
  clear.click();
  await tick();
  assert.equal(
    document.getElementById(searchId).value,
    "",
    `${page} clears search text`,
  );
  assert.equal(
    document.activeElement.id,
    searchId,
    `${page} restores search focus`,
  );
  assert.equal(
    document.querySelectorAll("#main tbody tr").length,
    rowsBefore,
    `${page} restores results`,
  );
  assert.equal(
    document.querySelector(`[data-clear-search="${searchId}"]`),
    null,
    `${page} hides clear on empty search`,
  );
}

// React demo scheduling reuses the shared date/time controls without changing form names.
document.querySelector('[data-page="jadwal"]').click();
await tick();
document.querySelector('[data-action="add-session"]').click();
await tick();
let scheduleForm = document.querySelector('[data-form="save-session"]');
assert.ok(scheduleForm.querySelector(".date-picker"));
assert.equal(scheduleForm.querySelectorAll(".time-picker").length, 2);
scheduleForm.querySelector(".date-picker-toggle").click();
await tick();
assert.ok(scheduleForm.querySelector(".date-picker-calendar"));
scheduleForm
  .querySelector(".date-picker-calendar")
  .dispatchEvent(
    new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
await tick();
assert.equal(scheduleForm.querySelector(".date-picker-calendar"), null);
assert.ok(
  document.querySelector('[role="dialog"]'),
  "Escape closes the calendar before the modal",
);
for (const [name, hour, minute] of [
  ["start", 9, 30],
  ["end", 10, 30],
]) {
  const control = scheduleForm.elements[name].closest(".time-picker");
  for (const [index, value] of [
    [0, hour],
    [1, minute],
  ]) {
    control.querySelectorAll('[role="combobox"]')[index].click();
    await tick();
    control.querySelector(`[role="option"][data-value="${value}"]`).click();
    await tick();
  }
}
assert.equal(scheduleForm.elements.start.value, "09:30");
assert.equal(scheduleForm.elements.end.value, "10:30");
const sessionData = new dom.window.FormData(scheduleForm);
assert.equal(sessionData.get("start"), "09:30");
assert.equal(sessionData.get("end"), "10:30");
document.querySelector('[data-action="close-modal"]').click();
await tick();
document.querySelector('[data-action="add-session"]').click();
await tick();
assert.equal(
  document.querySelector('[data-form="save-session"]').elements.start.value,
  "",
  "reopening has no stale picker state",
);
document.querySelector('[data-action="close-modal"]').click();
await tick();

// React scheduling preserves conflict validation and school-scoped storage.
document.querySelector('[data-action="add-session"]').click();
await tick();
scheduleForm = document.querySelector('[data-form="save-session"]');
for (const [key, value] of Object.entries({
  studentId: "S1",
  instructorId: "I1",
  carId: "C1",
  trans: "Matic",
  start: "08:30",
  end: "09:30",
}))
  scheduleForm.elements[key].value = value;
scheduleForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.match(
  scheduleForm.querySelector('[role="alert"]').textContent,
  /sudah terjadwal/,
);
scheduleForm.elements.start.value = "18:00";
scheduleForm.elements.end.value = "19:00";
scheduleForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.equal(document.querySelector('[data-form="save-session"]'), null);
assert.ok(
  JSON.parse(
    dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
  ).sessions.some((s) => s.start === "18:00" && s.studentId === "S1"),
);

// Student detail actions reuse the table icon treatment on desktop and mobile.
document.querySelector('[data-page="murid"]').click();
await tick();
for (const container of [".student-panel"]) {
  const detail = document.querySelector(`${container} [data-student="S1"]`);
  assert.equal(detail.className, "table-icon-action");
  assert.equal(
    detail.getAttribute("aria-label"),
    "Lihat detail Alya Ramadhani",
  );
  assert.equal(detail.title, "Lihat detail");
  assert.equal(detail.querySelector("use").getAttribute("href"), "#i-info");
  assert.equal(detail.textContent, "");
  detail.click();
  await tick();
  assert.match(
    document.querySelector('[role="dialog"]').textContent,
    /Alya Ramadhani/,
  );
  document.querySelector('[data-action="close-modal"]').click();
  await tick();
}

const studentSnapshot = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja") || "null",
);
const demoData = studentSnapshot || {
  ...JSON.parse(JSON.stringify((await import("../src/seed.mjs")).seed())),
};
const originalStudents = [...demoData.students];
demoData.students.push(
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `page-${i}`,
    name: `Pagination ${String(i).padStart(2, "0")}`,
    package: "Paket contoh",
    total: 6,
    done: 0,
    status: "Aktif",
  })),
);
dom.window.localStorage.setItem(
  "driving-school-demo-v1:radja",
  JSON.stringify(demoData),
);
dom.window.dispatchEvent(new Event("demo-data-changed"));
await tick();
assert.equal(document.querySelectorAll(".student-panel tbody tr").length, 10);
assert.match(
  document.querySelector(".instructor-footer").textContent,
  /18 murid/,
);
document.querySelector('[aria-label="Halaman berikutnya"]').click();
await tick();
assert.equal(document.querySelectorAll(".student-panel tbody tr").length, 8);
editInput(document.getElementById("studentSearch"), "Pagination");
await tick();
assert.equal(
  document.querySelector(".instructor-pages [aria-current]").textContent,
  "1",
);
assert.equal(document.querySelectorAll(".student-panel tbody tr").length, 10);
document.querySelector('[aria-label="Halaman berikutnya"]').click();
await tick();
assert.equal(document.querySelectorAll(".student-panel tbody tr").length, 2);
demoData.students = originalStudents;
dom.window.localStorage.setItem(
  "driving-school-demo-v1:radja",
  JSON.stringify(demoData),
);
dom.window.dispatchEvent(new Event("demo-data-changed"));
await tick();
editInput(document.getElementById("studentSearch"), "");
await tick();

document
  .querySelector('[data-page="instruktur"]')
  .dispatchEvent(new MouseEvent("click", { bubbles: true }));
await tick();
assert.ok(document.querySelector('[data-action="add-instructor"]'));
assert.ok(document.querySelector(".instructor-table"));
assert.equal(document.querySelectorAll(".instructor-table tbody tr").length, 3);
const instructorSearch = document.getElementById("instructorSearch");
Object.getOwnPropertyDescriptor(
  dom.window.HTMLInputElement.prototype,
  "value",
).set.call(instructorSearch, "instruktur b");
instructorSearch.dispatchEvent(new Event("input", { bubbles: true }));
await tick();
assert.equal(document.querySelectorAll(".instructor-table tbody tr").length, 1);
assert.match(
  document.querySelector(".instructor-table tbody").textContent,
  /Instruktur B/,
);
Object.getOwnPropertyDescriptor(
  dom.window.HTMLInputElement.prototype,
  "value",
).set.call(instructorSearch, "");
instructorSearch.dispatchEvent(new Event("input", { bubbles: true }));
await tick();
assert.ok(
  document.querySelector('[data-action="sort-instructor"][data-sort="name"]'),
);
assert.ok(
  document.querySelector(
    '.instructor-table [data-action="delete-instructor"] svg',
  ),
);
document.querySelector('[data-action="add-instructor"]').click();
await tick();
let instructorForm = document.querySelector(
  'form[data-form="save-instructor"]',
);
assert.ok(instructorForm);
await checkResourceErrors(instructorForm, "Nama instruktur");
instructorForm.querySelector('[name="name"]').value = "Instruktur Baru";
instructorForm.querySelector('[name="transmission"]').value = "Manual";
instructorForm.querySelector('[name="notes"]').value = "Catatan uji";
instructorForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.match(document.getElementById("main").textContent, /Instruktur Baru/);
let saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
const created = saved.instructors.find((i) => i.name === "Instruktur Baru");
assert.ok(created);
document
  .querySelector(`[data-action="edit-instructor"][data-id="${created.id}"]`)
  .click();
await tick();
instructorForm = document.querySelector('form[data-form="save-instructor"]');
instructorForm.querySelector('[name="name"]').value = "Instruktur Diperbarui";
instructorForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.equal(
  saved.instructors.find((i) => i.id === created.id).name,
  "Instruktur Diperbarui",
);
document.querySelector('[data-action="edit-instructor"][data-id="I1"]').click();
await tick();
instructorForm = document.querySelector('form[data-form="save-instructor"]');
instructorForm.querySelector('[name="transmission"]').value = "Matic";
instructorForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.match(
  document.getElementById("f-transmission-error").textContent,
  /Kompetensi/,
);
assert.equal(
  instructorForm.elements
    .namedItem("transmission")
    .getAttribute("aria-invalid"),
  "true",
);
assert.equal(document.getElementById("modalError"), null);
assert.equal(
  JSON.parse(
    dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
  ).instructors.find((i) => i.id === "I1").skills,
  "Matic & Manual",
);
document.querySelector('[data-action="close-modal"]').click();
await tick();
document
  .querySelector('[data-action="delete-instructor"][data-id="I1"]')
  .click();
await tick();
assert.match(
  document.querySelector('[role="alertdialog"]').textContent,
  /sesi/i,
);
assert.ok(saved.instructors.some((i) => i.id === "I1"));
document
  .querySelector('[role="alertdialog"] [data-action="close-modal"]')
  .click();
await tick();
document
  .querySelector(`[data-action="delete-instructor"][data-id="${created.id}"]`)
  .click();
await tick();
document
  .querySelector(
    `[data-action="confirm-delete-instructor"][data-id="${created.id}"]`,
  )
  .click();
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.ok(!saved.instructors.some((i) => i.id === created.id));
document
  .querySelector('[data-page="mobil"]')
  .dispatchEvent(new MouseEvent("click", { bubbles: true }));
await tick();
assert.ok(document.querySelector(".instructor-table"));
assert.equal(document.querySelectorAll(".instructor-table tbody tr").length, 3);
document.querySelector('[data-action="add-car"]').click();
await tick();
let carForm = document.querySelector('form[data-form="save-car"]');
assert.ok(carForm);
await checkResourceErrors(carForm, "Nama mobil");
assert.equal(document.getElementById("carImageInput"), null);
carForm.querySelector('[name="name"]').value = "Mobil Baru";
carForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
await tick();
assert.match(document.getElementById("main").textContent, /Mobil Baru/);
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
const carCreated = saved.cars.find((c) => c.name === "Mobil Baru");
assert.ok(carCreated);
document
  .querySelector(`[data-action="edit-car"][data-id="${carCreated.id}"]`)
  .click();
await tick();
carForm = document.querySelector('form[data-form="save-car"]');
carForm.querySelector('[name="name"]').value = "Mobil Diperbarui";
carForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.equal(
  saved.cars.find((c) => c.id === carCreated.id).name,
  "Mobil Diperbarui",
);
document.querySelector('[data-action="delete-car"][data-id="C1"]').click();
await tick();
assert.match(
  document.querySelector('[role="alertdialog"]').textContent,
  /sesi/i,
);
document
  .querySelector('[role="alertdialog"] [data-action="close-modal"]')
  .click();
await tick();
document
  .querySelector(`[data-action="delete-car"][data-id="${carCreated.id}"]`)
  .click();
await tick();
document
  .querySelector(
    `[data-action="confirm-delete-car"][data-id="${carCreated.id}"]`,
  )
  .click();
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.ok(!saved.cars.some((c) => c.id === carCreated.id));

// Packages use the shared CRUD kit and retain multiline descriptions as plain text.
const RealDate = dom.window.Date;
let pricingNow = new RealDate("2026-11-10T00:00:00Z").getTime();
dom.window.Date = class extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [pricingNow]));
  }
  static now() {
    return pricingNow;
  }
};
const originalSetTimeout = dom.window.setTimeout.bind(dom.window);
let midnightRefresh;
let midnightDelay;
dom.window.setTimeout = (callback, delay, ...args) => {
  if (delay > 60000) {
    midnightRefresh = callback;
    midnightDelay = delay;
  }
  return originalSetTimeout(callback, delay, ...args);
};
document.querySelector('[data-page="paket"]').click();
await tick();
assert.ok(
  document.querySelector('[data-action="add-package"]'),
  "package creation is available",
);
const packageSearch = document.querySelector("#packageSearch");
editInput(
  packageSearch,
  document.querySelector(".package-panel tbody tr strong").textContent,
);
await tick();
assert.match(
  document.querySelector(".instructor-footer").textContent,
  /Menampilkan 1 dari 1 paket/,
);
editInput(packageSearch, "");
await tick();
assert.ok(!document.querySelector(".package-panel").textContent.includes("â"));
document.querySelector('[data-action="delete-package"][data-id="P1"]').click();
await tick();
assert.match(
  document.querySelector('[role="alertdialog"]').textContent,
  /murid/i,
);
assert.equal(
  document.querySelector('[data-action="confirm-delete-package"]'),
  null,
);
document
  .querySelector('[role="alertdialog"] [data-action="close-modal"]')
  .click();
await tick();
document.querySelector('[data-action="add-package"]').click();
await tick();
let packageForm = document.querySelector('[data-form="save-package"]');
assert.ok(
  packageForm.elements.normal_price,
  "package form includes normal price",
);
assert.equal(
  packageForm.elements.normal_price.type,
  "text",
  "formatted currency uses a text field",
);
assert.equal(packageForm.elements.normal_price.inputMode, "decimal");
assert.equal(packageForm.elements.discount_price, undefined);
packageForm.elements.session_duration_minutes.value = "60";
for (const [digit, expected] of [
  ["8", "8"],
  ["0", "80"],
  ["0", "800"],
  ["0", "8.000"],
  ["0", "80.000"],
  ["0", "800.000"],
]) {
  editInput(
    packageForm.elements.normal_price,
    packageForm.elements.normal_price.value + digit,
  );
  await tick();
  assert.equal(
    packageForm.elements.normal_price.value,
    expected,
    "format on each keystroke",
  );
}
assert.equal(packageForm.elements.normal_price.value, "800.000");
for (const invalid of ["800.000a", "Rp800000", "1e3", "-1", "800.000,123"]) {
  editInput(packageForm.elements.normal_price, invalid);
  await tick();
  assert.equal(
    packageForm.elements.normal_price.value,
    "800.000",
    "reject invalid input without altering the last valid amount",
  );
}
packageForm.elements.name.value = "Latihan khusus";
packageForm.elements.total_sessions.value = "0";
packageForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.equal(
  packageForm.elements.total_sessions.getAttribute("aria-invalid"),
  "true",
);
assert.equal(document.activeElement, packageForm.elements.total_sessions);
const description =
  '- Belajar parkir\n• Latihan tanjakan\n1. Evaluasi\n<script>alert("test")</script>';
packageForm.elements.total_sessions.value = "6";
packageForm.elements.description.value = description;
editInput(packageForm.elements.normal_price, "500000,50");
packageForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
const packageCreated = saved.packages.find((p) => p.name === "Latihan khusus");
assert.equal(packageCreated.total_sessions, 6);
assert.equal(packageCreated.description, description);
assert.equal(packageCreated.normal_price, 500000.5);
assert.equal(packageCreated.session_duration_minutes, 60);
assert.equal(packageCreated.transmission, "Matic");
assert.equal(packageCreated.discount_price, undefined);
assert.match(
  document.querySelector(".instructor-table").textContent,
  /1\. Evaluasi/,
);
assert.equal(document.querySelector(".instructor-table script"), null);
editInput(document.getElementById("packageSearch"), "TANJAKAN");
await tick();
assert.equal(document.querySelectorAll(".instructor-table tbody tr").length, 1);
editInput(document.getElementById("packageSearch"), "");
await tick();
document.querySelector('[data-page="dashboard"]').click();
await tick();
document.querySelector('[data-page="paket"]').click();
await tick();
assert.match(
  document.querySelector(".instructor-table").textContent,
  /Latihan khusus/,
);
picker.value = "demo-b";
picker.dispatchEvent(new Event("change", { bubbles: true }));
for (
  let i = 0;
  i < 75 &&
  document.getElementById("main").textContent.includes("Latihan khusus");
  i++
)
  await tick();
assert.doesNotMatch(
  document.getElementById("main").textContent,
  /Latihan khusus/,
);
picker.value = "radja";
picker.dispatchEvent(new Event("change", { bubbles: true }));
for (
  let i = 0;
  i < 75 &&
  !document.querySelector(
    `[data-action="edit-package"][data-id="${packageCreated.id}"]`,
  );
  i++
)
  await tick();
document
  .querySelector(`[data-action="edit-package"][data-id="${packageCreated.id}"]`)
  .click();
await tick();
packageForm = document.querySelector('[data-form="save-package"]');
assert.equal(packageForm.elements.description.value, description);
packageForm.elements.name.value = "Latihan diperbarui";
packageForm.elements.active.value = "false";
packageForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.equal(
  saved.packages.find((p) => p.id === packageCreated.id).name,
  "Latihan diperbarui",
);
assert.equal(
  saved.packages.find((p) => p.id === packageCreated.id).active,
  false,
);
document
  .querySelector(
    `[data-action="delete-package"][data-id="${packageCreated.id}"]`,
  )
  .click();
await tick();
document.querySelector('[data-action="close-modal"]').click();
await tick();
assert.match(
  document.querySelector(".instructor-table").textContent,
  /Latihan diperbarui/,
);
document
  .querySelector(
    `[data-action="delete-package"][data-id="${packageCreated.id}"]`,
  )
  .click();
await tick();
document.querySelector('[data-action="confirm-delete-package"]').click();
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.ok(!saved.packages.some((p) => p.id === packageCreated.id));
const allowanceBefore = saved.students.find((s) => s.id === "S1").total;
document.querySelector('[data-action="edit-package"][data-id="P2"]').click();
await tick();
packageForm = document.querySelector('[data-form="save-package"]');
packageForm.elements.total_sessions.value = "10";
packageForm.elements.name.value = "Paket berganti nama";
packageForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.equal(saved.packages.find((p) => p.id === "P2").total_sessions, 10);
assert.equal(saved.students.find((s) => s.id === "S1").total, allowanceBefore);
document.querySelector('[data-action="delete-package"][data-id="P2"]').click();
await tick();
assert.equal(
  document.querySelector('[data-action="confirm-delete-package"]'),
  null,
  "renaming must not bypass historical references",
);
document
  .querySelector('[role="alertdialog"] [data-action="close-modal"]')
  .click();
await tick();
dom.window.Date = RealDate;
dom.window.setTimeout = originalSetTimeout;

// Settings uses the same school profile fields as live setup, not demo integration cards.
document.querySelector('[data-page="pengaturan"]').click();
for (
  let i = 0;
  i < 75 && !document.querySelector('.school-profile [name="name"]');
  i++
)
  await tick();
assert.doesNotMatch(
  document.getElementById("main").textContent,
  /Integrasi dan data|Aturan penting|WhatsApp otomatis|Jenis layanan/,
);
assert.equal(
  document.getElementById("main").textContent.match(/Pengaturan Sekolah/g)
    ?.length,
  1,
  "settings title must not repeat",
);
const settingsHeading = document.querySelector("#main .page-heading");
assert.ok(settingsHeading, "settings must use the shared page heading");
assert.equal(
  settingsHeading.querySelector("h1").textContent,
  "Pengaturan Sekolah",
);
assert.ok(
  settingsHeading.nextElementSibling.matches(".demo-banner"),
  "demo notice must follow the heading",
);
assert.ok(
  settingsHeading.nextElementSibling.nextElementSibling.matches(".panel"),
  "profile panel must follow the demo notice",
);
assert.match(
  document.getElementById("main").textContent,
  /Profil belum lengkap/,
);
assert.match(document.getElementById("main").textContent, /simulasi lokal/i);
let profileForm = document.querySelector(".school-profile");
assert.ok(profileForm, "settings must contain the shared school profile form");
assert.ok(profileForm.querySelector('[name="location"]'));
assert.ok(profileForm.querySelector('[name="weekday_closed"]'));
assert.ok(profileForm.querySelector('[name="weekend_closed"]').checked);
assert.equal(
  profileForm.querySelector('[name="setup_complete"]'),
  null,
  "completion is not editable",
);
assert.equal(
  document.querySelector(".time-preview"),
  null,
  "comparison prototypes are removed after choosing a picker",
);
const schoolPicker = profileForm.querySelector(".time-picker");
assert.equal(
  schoolPicker.querySelectorAll('input[role="combobox"]').length,
  2,
  "hours and minutes can be typed or selected independently",
);
assert.equal(
  schoolPicker.querySelectorAll(".time-picker-toggle").length,
  2,
  "each segment has one dropdown control instead of step buttons",
);
profileForm.querySelector('[name="name"]').value = " ";
profileForm.querySelector('[name="location"]').value = "Alamat contoh";
profileForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.match(
  document.getElementById("main").textContent,
  /Nama sekolah wajib diisi/,
);
assert.equal(
  profileForm.querySelector('[name="name"]').getAttribute("aria-invalid"),
  "true",
);
profileForm.querySelector('[name="name"]').value = "Sekolah Uji";
profileForm.querySelector('[name="weekday_closed"]').click();
await tick();
profileForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
await tick();
assert.match(
  document.getElementById("main").textContent,
  /Profil belum lengkap/,
);
assert.equal(
  JSON.parse(dom.window.localStorage.getItem("driving-school-demo-v1:radja"))
    .schoolProfile,
  undefined,
);
profileForm.querySelector('[name="weekday_closed"]').click();
await tick();
profileForm.querySelector('[name="weekday_open"]').value = "08:00";
profileForm.querySelector('[name="weekday_close"]').value = "17:00";
const sessionsBeforeTimezoneChange = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
).sessions;
profileForm.querySelector('[name="timezone"]').value = "Asia/Jayapura";
profileForm.dispatchEvent(
  new Event("submit", { bubbles: true, cancelable: true }),
);
for (
  let i = 0;
  i < 75 &&
  !document
    .getElementById("main")
    .textContent.includes("Perubahan demo berhasil disimpan");
  i++
)
  await tick();
assert.match(
  document.getElementById("main").textContent,
  /Perubahan demo berhasil disimpan/,
);
assert.doesNotMatch(
  document.getElementById("main").textContent,
  /Akses mengikuti status terbaru dari server/,
);
saved = JSON.parse(
  dom.window.localStorage.getItem("driving-school-demo-v1:radja"),
);
assert.deepEqual(saved.schoolProfile, {
  name: "Sekolah Uji",
  location: "Alamat contoh",
  timezone: "Asia/Jayapura",
  setup_complete: true,
  weekday_closed: false,
  weekday_open: "08:00",
  weekday_close: "17:00",
  weekend_closed: true,
  weekend_open: null,
  weekend_close: null,
});
assert.deepEqual(
  saved.sessions,
  sessionsBeforeTimezoneChange,
  "correcting timezone preserves session dates and times",
);
document.querySelector('[data-page="dashboard"]').click();
await tick();
document.querySelector('[data-page="pengaturan"]').click();
for (
  let i = 0;
  i < 75 && !document.querySelector('.school-profile [name="name"]');
  i++
)
  await tick();
assert.equal(
  document.querySelector('.school-profile [name="name"]').value,
  "Sekolah Uji",
);
picker.value = "demo-b";
picker.dispatchEvent(new Event("change", { bubbles: true }));
for (
  let i = 0;
  i < 75 && !document.querySelector('.school-profile [name="name"]');
  i++
)
  await tick();
assert.equal(
  document.querySelector('.school-profile [name="name"]').value,
  "Sekolah Mengemudi Contoh",
);
assert.match(
  document.getElementById("main").textContent,
  /Profil belum lengkap/,
);
console.log("UI smoke passed");
dom.window.close();
