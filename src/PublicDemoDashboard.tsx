import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardShell, SidebarStateProvider } from './DashboardShell';
import { SchoolProfile } from './auth-ui';
import { LiveApp, type OnboardingProgress } from './live';
import { activeDemoSchoolKey, demoSchools, isPublicDemoPath } from './demoStore.mjs';
import { createPublicDemoApi } from './publicDemoApi.mjs';
import { ConfirmDialog, DemoNotice, PageHeading, showToast } from './ui';

const pages = ['home', 'sessions', 'students', 'instructors', 'vehicles', 'packages', 'settings'];
const currentPage = () => {
  const slug = location.pathname.replace(/\/+$/, '').split('/').pop() || '';
  return pages.includes(slug) ? slug : 'home';
};
const initialProgress: OnboardingProgress = { packages: true, instructors: true, vehicles: true, students: true, hasSessionEvidence: true };

export function PublicDemoDashboard({ onNavigateAuth }: { onNavigateAuth: (path: '/login' | '/register') => void }) {
  const [schoolId, setSchoolId] = useState(() => demoSchools.find(s => s.id === sessionStorage.getItem(activeDemoSchoolKey))?.id || demoSchools[0].id);
  const [page, setPage] = useState(currentPage);
  const [, setRevision] = useState(0);
  const [resetVersion, setResetVersion] = useState(0);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetError, setResetError] = useState('');
  const [saved, setSaved] = useState(0);
  const [progress, setProgress] = useState(initialProgress);
  const fixture = demoSchools.find(s => s.id === schoolId)!;
  const changed = useCallback(() => setRevision(n => n + 1), []);
  const store = useMemo(() => createPublicDemoApi(sessionStorage, fixture, changed), [fixture, changed]);
  const school = store.load().profile;
  const markProgress = useCallback((patch: Partial<OnboardingProgress>) => setProgress(current => ({ ...current, ...patch })), []);
  const navigate = (next: string) => {
    const target = pages.includes(next) ? next : 'home';
    if (target !== page) history.pushState(null, '', `/demo/${target}`);
    setPage(target); setSaved(0);
  };
  useEffect(() => {
    history.replaceState(null, '', `/demo/${currentPage()}` + location.search + location.hash);
    const pop = () => { if (isPublicDemoPath()) { setPage(currentPage()); setSaved(0); } };
    const reset = () => { setResetError(''); setResetOpen(true); };
    window.addEventListener('popstate', pop);
    window.addEventListener('demo-request-reset', reset);
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('demo-request-reset', reset); };
  }, []);
  const authLink = (target: '/login' | '/register', label: string) => <a href={target} className={`btn ${target === '/register' ? 'btn-primary' : 'btn-quiet'} demo-auth-btn`} data-action={target === '/register' ? 'demo-register' : 'demo-login'} onClick={e => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); onNavigateAuth(target); }
  }}>{label}</a>;
  const demo = {
    id: schoolId, schools: demoSchools, hideReports: true, liveLayout: true,
    onChange: (id: string) => { sessionStorage.setItem(activeDemoSchoolKey, id); setSchoolId(id); setProgress(initialProgress); setSaved(0); },
    actions: <>{authLink('/login', 'Masuk')}{authLink('/register', 'Daftar gratis')}</>,
    notice: <DemoNotice ownerPreview />,
  };
  return <SidebarStateProvider><div data-react-page={({ home: 'OverviewPage', sessions: 'SchedulePage', settings: 'SettingsPage' } as Record<string, string>)[page]}>
    {page === 'settings' ? <DashboardShell school={school} demo={demo} page={page} onNavigate={navigate} loggingOut={false}>
      <PageHeading label="Pengaturan Sekolah" description="Profil dan jam operasional sekolah." />
      <SchoolProfile key={`${schoolId}-${resetVersion}`} school={school} api={store.request} saved={saved} showHeading={false} onSaved={async () => setSaved(Date.now())} retryAccess={changed} successMessage="Perubahan demo berhasil disimpan." />
    </DashboardShell> : <LiveApp key={`${schoolId}-${resetVersion}`} school={school} api={store.request} initialPage={page} onNavigate={navigate} loggingOut={false} progress={progress} markProgress={markProgress} demo={demo} />}
    {resetOpen && <ConfirmDialog title="Reset data demo?" desc="Data sekolah demo aktif akan dikembalikan ke contoh awal." body={resetError || 'Perubahan selama mencoba demo ini akan dihapus. Data live tidak terpengaruh.'} confirmLabel="Ya, lanjutkan" confirmAction="do-reset" onClose={() => setResetOpen(false)} onConfirm={() => {
      try { store.reset(); setProgress(initialProgress); setSaved(0); setResetOpen(false); setResetVersion(n => n + 1); showToast('Data demo direset.'); }
      catch (e) { setResetError(e instanceof Error ? e.message : String(e)); }
    }} />}
  </div></SidebarStateProvider>;
}
