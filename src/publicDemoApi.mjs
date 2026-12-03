import { seed, isoDay } from './seed.mjs';
import { instructorTablePage } from './instructorTable.mjs';

export const publicDemoKey = schoolId => `driving-school-demo-v2:${schoolId}`;
const pending = ['Menunggu konfirmasi', 'Terkonfirmasi'];
const holdsQuota = status => [...pending, 'Selesai'].includes(status);
const moveDay = (day, delta) => new Date(Date.parse(`${day}T12:00:00Z`) + delta * 86400000).toISOString().slice(0, 10);
const fail = message => { throw Error(message); };

function initialData(school) {
  const sample = seed();
  const today = isoDay(new Date(), school.timeZone);
  const offset = Math.round((Date.parse(today) - Date.parse(sample.sessions[0].date)) / 86400000);
  const packages = sample.packages.flatMap(p => ['Matic', 'Manual'].map(transmission => ({ ...p, id: `${p.id}-${transmission}`, name: `${p.name} · ${transmission}`, transmission })));
  return {
    profile: { id: school.id, name: school.name, location: school.location, timezone: school.timeZone, role: 'owner', setup_complete: true, weekday_closed: false, weekday_open: '07:00', weekday_close: '18:00', weekend_closed: false, weekend_open: '07:00', weekend_close: '18:00' },
    students: sample.students.map((s, i) => ({ id: s.id, name: s.name, phone: s.phone, created_at: new Date(Date.UTC(2026, 0, i + 1)).toISOString() })),
    packages,
    instructors: sample.instructors.map(({ skills, ...i }) => ({ ...i, transmission: skills })),
    vehicles: sample.cars.map(({ trans, ...c }) => ({ ...c, transmission: trans })),
    student_enrollments: sample.students.map(s => {
      const pack = packages.find(p => p.id === `${s.packageId}-${s.package.includes('Manual') ? 'Manual' : 'Matic'}`);
      return { id: `E-${s.id}`, student_id: s.id, package_id: pack.id, package_name: pack.name, agreed_price: pack.normal_price, total_sessions: pack.total_sessions, transmission: pack.transmission, session_duration_minutes: pack.session_duration_minutes, status: 'Aktif' };
    }),
    sessions: [...sample.sessions, { ...sample.sessions[3], id: 'B8', date: moveDay(sample.sessions[0].date, -1), status: 'Menunggu konfirmasi' }].map(s => ({ id: s.id, student_id: s.studentId, enrollment_id: `E-${s.studentId}`, session_date: moveDay(s.date, offset), start_time: s.start, end_time: s.end, transmission: s.trans, instructor_id: s.instructorId, vehicle_id: s.carId, status: s.status })),
  };
}

// shortcut: only dashboard operations are simulated; authentication and staff invitations stay outside this local adapter.
export function createPublicDemoApi(storage, school, onChange = () => {}) {
  const key = publicDemoKey(school.id);
  const load = () => {
    const raw = storage.getItem(key);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        if (data.profile && ['students', 'packages', 'instructors', 'vehicles', 'student_enrollments', 'sessions'].every(k => Array.isArray(data[k]))) return data;
      } catch { /* Invalid sample data starts a fresh simulation. */ }
    }
    return initialData(school);
  };
  const save = data => {
    try { storage.setItem(key, JSON.stringify(data)); }
    catch { fail('Gagal menyimpan demo di tab ini. Atur ulang demo atau periksa penyimpanan browser.'); }
    onChange();
  };
  const enrollmentProgress = (data, enrollment) => {
    const sessions = data.sessions.filter(s => s.enrollment_id === enrollment.id);
    const completed_sessions = sessions.filter(s => s.status === 'Selesai').length;
    const scheduled_sessions = sessions.filter(s => pending.includes(s.status)).length;
    return { ...enrollment, completed_sessions, scheduled_sessions, remaining_sessions: Math.max(0, enrollment.total_sessions - completed_sessions - scheduled_sessions) };
  };
  const page = (items, params) => {
    const page = Math.max(1, Number(params.get('page')) || 1), pageSize = Math.max(1, Number(params.get('page_size')) || 100);
    return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize };
  };
  const request = async (path, method = 'GET', body = {}) => {
    const url = new URL(path, 'http://demo.local');
    const [, prefix, schoolId, collection, id] = url.pathname.split('/');
    if (prefix !== 'schools' || schoolId !== school.id) fail('Sekolah demo tidak ditemukan.');
    const data = load(), params = url.searchParams;
    if (collection === 'settings') {
      if (method === 'GET') return [data.profile];
      if (method !== 'PUT') fail('Aksi pengaturan tidak tersedia dalam demo.');
      if (!body.name?.trim() || !body.location?.trim() || !['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'].includes(body.timezone)) fail('Lengkapi profil sekolah.');
      const profile = { ...data.profile, name: body.name.trim(), location: body.location.trim(), timezone: body.timezone };
      for (const group of ['weekday', 'weekend']) {
        const hours = body[group];
        if (!hours || (!hours.closed && (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hours.open) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hours.close) || hours.open >= hours.close))) fail('Jam operasional tidak valid.');
        Object.assign(profile, { [`${group}_closed`]: !!hours.closed, [`${group}_open`]: hours.closed ? null : hours.open, [`${group}_close`]: hours.closed ? null : hours.close });
      }
      if (profile.weekday_closed && profile.weekend_closed) fail('Minimal satu kelompok hari harus buka.');
      data.profile = profile; save(data); return school.id;
    }
    if (collection === 'home' && method === 'GET') {
      const today = isoDay(new Date(), data.profile.timezone);
      const decorate = s => ({ ...s, student_name: data.students.find(x => x.id === s.student_id)?.name });
      const ordered = [...data.sessions].sort((a, b) => `${a.session_date} ${a.start_time}`.localeCompare(`${b.session_date} ${b.start_time}`));
      const todaySessions = ordered.filter(s => s.session_date === today);
      const overdue = ordered.filter(s => pending.includes(s.status) && s.session_date >= moveDay(today, -30) && `${s.session_date} ${s.end_time}` < new Intl.DateTimeFormat('sv-SE', { timeZone: data.profile.timezone, dateStyle: 'short', timeStyle: 'short' }).format(new Date()));
      return { date: today, today_count: todaySessions.length, pending_count: todaySessions.filter(s => s.status === 'Menunggu konfirmasi').length, overdue_count: overdue.length, today_sessions: todaySessions.map(decorate), overdue_sessions: overdue.map(decorate) };
    }
    if (!['students', 'packages', 'instructors', 'vehicles', 'student_enrollments', 'sessions'].includes(collection)) fail('Fitur ini tidak disimulasikan.');
    const rows = data[collection];
    const existing = id ? rows.find(row => row.id === id) : null;
    if (id && !existing) fail('Data demo tidak ditemukan.');
    if (method === 'GET') {
      if (collection === 'student_enrollments') return page(rows.filter(e => e.student_id === params.get('student_id')).map(e => enrollmentProgress(data, e)), params);
      if (collection === 'sessions') return page(rows.filter(s => (!params.has('student_id') || s.student_id === params.get('student_id')) && (!params.has('date_from') || s.session_date >= params.get('date_from')) && (!params.has('date_to') || s.session_date <= params.get('date_to'))).sort((a, b) => `${a.session_date} ${a.start_time}`.localeCompare(`${b.session_date} ${b.start_time}`)), params);
      if (collection === 'students' || (collection === 'instructors' && params.has('page'))) return instructorTablePage(rows, { query: params.get('search') || '', sort: params.get('sort') || 'name', direction: params.get('direction') || 'asc', page: Number(params.get('page')) || 1, pageSize: Number(params.get('page_size')) || 100 });
      return rows;
    }
    if (method === 'DELETE') {
      if (!existing || !['instructors', 'vehicles'].includes(collection)) fail('Penghapusan tidak tersedia.');
      if (data.sessions.some(s => s[collection === 'instructors' ? 'instructor_id' : 'vehicle_id'] === id)) fail('Data masih tercatat pada sesi. Riwayat harus tetap disimpan.');
      data[collection] = rows.filter(row => row.id !== id); save(data); return null;
    }
    if (!['POST', 'PATCH'].includes(method) || (method === 'PATCH' && !existing)) fail('Aksi demo tidak tersedia.');
    let next = { ...existing, ...body, id: existing?.id || crypto.randomUUID() };
    if (collection === 'student_enrollments') {
      const pack = data.packages.find(p => p.id === body.package_id && p.active);
      if (method !== 'POST' || !pack || !data.students.some(s => s.id === body.student_id)) fail('Pilih murid dan paket aktif.');
      next = { id: next.id, student_id: body.student_id, package_id: pack.id, package_name: pack.name, agreed_price: pack.normal_price, total_sessions: pack.total_sessions, transmission: pack.transmission, session_duration_minutes: pack.session_duration_minutes, status: 'Aktif' };
    } else if (collection === 'sessions') {
      if (existing && !pending.includes(existing.status)) fail('Sesi yang sudah final tidak dapat diubah.');
      if (!['Menunggu konfirmasi', 'Terkonfirmasi', 'Selesai', 'Dibatalkan', 'Tidak hadir'].includes(next.status)) fail('Status sesi tidak valid.');
      if (!existing && !pending.includes(next.status)) fail('Sesi baru harus menunggu konfirmasi atau terkonfirmasi.');
      if (existing && (next.student_id !== existing.student_id || next.enrollment_id !== existing.enrollment_id)) fail('Murid dan paket mengikuti sesi yang tercatat.');
      if (['Dibatalkan', 'Tidak hadir'].includes(next.status)) {
        if (next.status === 'Dibatalkan' && (!['student', 'school'].includes(next.cancellation_party) || (next.cancellation_note || '').length > 1000)) fail('Pilih pihak pembatal dan catatan maksimal 1.000 karakter.');
      } else {
        const enrollment = data.student_enrollments.find(e => e.id === next.enrollment_id && e.student_id === next.student_id);
        if (!enrollment || enrollment.status !== 'Aktif') fail('Pilih paket murid aktif.');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(next.session_date) || !Number.isFinite(Date.parse(`${next.session_date}T12:00:00Z`)) || ![next.start_time, next.end_time].every(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)) || next.start_time >= next.end_time) fail('Tanggal atau jam sesi tidak valid.');
        if (['Selesai', 'Tidak hadir'].includes(next.status) && next.session_date > isoDay(new Date(), data.profile.timezone)) fail('Sesi mendatang belum dapat ditandai selesai atau tidak hadir.');
        const minutes = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
        if (next.transmission !== enrollment.transmission || minutes(next.end_time) - minutes(next.start_time) !== enrollment.session_duration_minutes) fail('Transmisi dan durasi harus mengikuti paket murid.');
        for (const [kind, field] of [['instructors', 'instructor_id'], ['vehicles', 'vehicle_id']]) {
          const resource = data[kind].find(r => r.id === next[field]);
          if (!resource || (!resource.active && existing?.[field] !== resource.id) || (resource.transmission !== next.transmission && !(kind === 'instructors' && resource.transmission === 'Matic & Manual'))) fail('Pilih instruktur dan mobil yang sesuai paket.');
        }
        const group = [0, 6].includes(new Date(`${next.session_date}T12:00:00Z`).getUTCDay()) ? 'weekend' : 'weekday';
        if (data.profile[`${group}_closed`] || next.start_time < data.profile[`${group}_open`] || next.end_time > data.profile[`${group}_close`]) fail('Sesi di luar jam operasional sekolah.');
        if (data.sessions.some(s => s.id !== next.id && holdsQuota(s.status) && s.session_date === next.session_date && next.start_time < s.end_time && next.end_time > s.start_time && ['student_id', 'instructor_id', 'vehicle_id'].some(k => s[k] === next[k]))) fail('Jadwal bentrok dengan sesi lain.');
        if (!(existing && holdsQuota(existing.status)) && enrollmentProgress(data, enrollment).remaining_sessions <= 0) fail('Kuota paket telah habis.');
      }
      if (next.status === 'Tidak hadir' && next.session_date > isoDay(new Date(), data.profile.timezone)) fail('Sesi mendatang belum dapat ditandai tidak hadir.');
    } else {
      if (typeof next.name !== 'string' || !next.name.trim() || next.name.length > 70) fail('Nama wajib diisi, maksimal 70 karakter.');
      next.name = next.name.trim();
      if (collection === 'students') next.created_at ||= new Date().toISOString();
      else {
        if (!['Matic', 'Manual', ...(collection === 'instructors' ? ['Matic & Manual'] : [])].includes(next.transmission) || typeof next.active !== 'boolean') fail('Transmisi atau status tidak valid.');
        if (collection === 'packages') {
          if (!Number.isSafeInteger(next.total_sessions) || next.total_sessions < 1 || !Number.isInteger(next.session_duration_minutes) || next.session_duration_minutes < 1 || next.session_duration_minutes > 1439 || !Number.isFinite(next.normal_price) || next.normal_price < 0) fail('Jumlah sesi, durasi, atau harga paket tidak valid.');
        } else if (existing) {
          const assigned = data.sessions.filter(s => s[collection === 'instructors' ? 'instructor_id' : 'vehicle_id'] === id);
          if (assigned.some(s => next.transmission !== s.transmission && !(collection === 'instructors' && next.transmission === 'Matic & Manual'))) fail('Transmisi tidak cocok dengan sesi yang sudah tercatat.');
          if (!next.active && assigned.some(s => pending.includes(s.status) && s.session_date >= isoDay(new Date(), data.profile.timezone))) fail('Masih memiliki sesi mendatang. Pindahkan sesi sebelum menonaktifkan.');
        }
      }
    }
    if (existing) rows[rows.indexOf(existing)] = next; else rows.unshift(next);
    save(data); return next.id;
  };
  return { request, load, reset: () => save(initialData(school)) };
}
