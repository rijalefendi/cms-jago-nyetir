const today = '2026-11-27';
const monthStart = '2026-10-28';
const sessions = [
  { date: today, start: '08:00', end: '09:00', name: 'Nadia Putri', status: 'Selesai' },
  { date: today, start: '09:30', end: '10:30', name: 'Raka Mahendra', status: 'Terkonfirmasi' },
  { date: today, start: '11:00', end: '12:00', name: 'Intan Pramesti', status: 'Menunggu konfirmasi' },
  { date: today, start: '13:30', end: '14:30', name: 'Dimas Fadli', status: 'Terkonfirmasi' },
  { date: today, start: '15:00', end: '16:00', name: 'Salsa Aulia', status: 'Menunggu konfirmasi' },
  { date: '2026-11-26', start: '14:00', end: '15:00', name: 'Farhan Aditya', status: 'Terkonfirmasi' },
  { date: '2026-11-25', start: '10:00', end: '11:00', name: 'Maya Larasati', status: 'Menunggu konfirmasi' },
  { date: '2026-11-23', start: '16:00', end: '17:00', name: 'Bagas Saputra', status: 'Terkonfirmasi' },
];

const agenda = sessions.filter(session => session.date === today);
const overdue = sessions.filter(session => session.date < today);
const pendingCount = agenda.filter(session => session.status === 'Menunggu konfirmasi').length;

const school = 'Sekolah Mengemudi Cakrawala';
const statusStyle = {
  'Menunggu konfirmasi': 'pending',
  Terkonfirmasi: 'confirmed',
  Selesai: 'complete',
};
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const dayFormat = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: 'UTC' });
const formatDate = date => dateFormat.format(new Date(date + 'T12:00:00Z'));
const dayName = dayFormat.format(new Date(today + 'T12:00:00Z'));
const overdueRange = monthStart + '–' + today;
const main = document.querySelector('main');
const announcement = document.querySelector('#announcement');

let variant = 'agenda';

const icons = {
  reload: '<path d="M19 8a7.5 7.5 0 1 0 .2 7.5M19 3.5V8h-4.5"/>',
  calendar: '<rect x="3.5" y="6" width="17" height="14" rx="2"/><path d="M7.5 3.5v5m9-5v5m-13 2h17"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5m0 3h.01"/>',
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const url = (name, date) => '?varian=' + name + (date ? '&tanggal=' + date : '');
const scheduleLink = (label, css) => `<a class="button ${css}" href="${url(variant, today)}">${icon('calendar')}${label}</a>`;
const statusBadge = status => `<span class="status ${statusStyle[status]}">${status}</span>`;

function sessionRows(rows, linked = true) {
  return `<ul class="session-list" role="list">${rows.map(session => {
    const details = `<span class="session-time"><time datetime="${session.date}T${session.start}+08:00">${session.start}</time><span>${formatDate(session.date)}</span></span>
      <span class="session-person"><strong>${session.name}</strong><span>${session.start}–${session.end} WITA</span></span>
      ${statusBadge(session.status)}`;
    return `<li>${linked
      ? `<a class="session-row" href="${url(variant, session.date)}">${details}${icon('next')}</a>`
      : `<div class="session-row">${details}</div>`}</li>`;
  }).join('')}</ul>`;
}

function sessionSection(kind, rows) {
  const isAgenda = kind === 'agenda';
  const title = isAgenda ? 'Agenda hari ini' : 'Perlu ditindaklanjuti';
  const description = isAgenda ? `${formatDate(today)} · WITA · ${agenda.length} sesi`
    : `Sesi lewat belum diperbarui · 30 hari terakhir <span class="range">(${overdueRange})</span>`;

  return `<section class="session-section ${kind}-section" aria-labelledby="${kind}-title">
    <header class="section-head">
      ${isAgenda && variant === 'agenda'
        ? `<time class="date-tile" datetime="${today}" aria-hidden="true"><strong>${today.slice(8)}</strong><span>${dayName}</span></time>` : ''}
      <div><h2 id="${kind}-title">${title}</h2><p>${description}</p></div>
    </header>
    ${sessionRows(rows)}
  </section>`;
}

function summary() {
  return `<dl class="summary" aria-label="Ringkasan sesi">
    <div class="summary-stat"><span class="metric-symbol" aria-hidden="true">${icon('clock')}</span><dt>Menunggu konfirmasi</dt><dd class="stat-count">${pendingCount}</dd><dd class="stat-note">Jadwal hari ini</dd></div>
    <div class="summary-stat"><span class="metric-symbol" aria-hidden="true">${icon('alert')}</span><dt>Sesi lewat</dt><dd class="stat-count">${overdue.length}</dd><dd class="stat-note">Belum diperbarui · 30 hari terakhir</dd></div>
  </dl>`;
}

function guidance() {
  return `<section class="guidance">
    <span class="guide-icon">${icon('check')}</span>
    <div><h2>Jadwal sudah tersedia</h2><p>Buka Jadwal untuk melihat dan mengelola sesi latihan.</p></div>
    ${scheduleLink('Buka menu Jadwal', 'quiet')}
  </section>`;
}

function home() {
  const todayPanel = sessionSection('agenda', agenda);
  const overduePanel = sessionSection('overdue', overdue);
  const metrics = summary();
  const body = `${todayPanel}<div class="agenda-aside">${metrics}${overduePanel}</div>`;
  return `<header class="page-head">
    <div><h1>Beranda</h1><p>${school}</p></div>
    <div class="page-actions">
      <button class="button quiet" type="button" id="refresh">${icon('reload')}Muat ulang</button>
      ${scheduleLink('Buka jadwal', 'primary')}
    </div>
  </header>
  <div class="dashboard">${body}</div>
  ${guidance()}`;
}

function schedule(date) {
  const rows = sessions.filter(session => session.date === date);
  return `<header class="page-head">
    <div><h1>Jadwal</h1><p>${school}</p></div>
    <a class="button quiet" href="${url(variant)}">Kembali ke Beranda</a>
  </header>
  <section class="session-section schedule-section" aria-labelledby="schedule-title">
    <header class="section-head">
      <div><h2 id="schedule-title">${formatDate(date)}</h2><p>WITA · ${rows.length} sesi</p></div>
    </header>
    ${sessionRows(rows, false)}
  </section>`;
}

function render() {
  const params = new URLSearchParams(location.search);
  variant = 'agenda';
  const date = sessions.find(session => session.date === params.get('tanggal'))?.date;
  document.body.dataset.view = date ? 'jadwal' : variant;
  document.title = (date ? 'Jadwal' : 'Beranda') + ' | AturSetir';
  main.innerHTML = date ? schedule(date) : home();
}

document.addEventListener('click', event => {
  if (event.target.closest('#refresh')) {
    render();
    document.querySelector('#refresh').focus({ preventScroll: true });
    announcement.textContent = '';
    requestAnimationFrame(() => { announcement.textContent = 'Data simulasi dimuat ulang.'; });
    return;
  }
  const link = event.target.closest('a[href^="?varian="]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  render();
  main.focus();
  window.scrollTo(0, 0);
});

window.addEventListener('popstate', render);
render();
