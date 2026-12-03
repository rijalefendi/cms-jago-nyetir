import React from 'react';
import { SchoolProfile } from './auth-ui';
import type { Api } from './auth';
import { Button, Icon, PageHeading } from './ui';
import { createDemoStore, demoSchools, getDemoStorage, isPublicDemoPath } from './demoStore.mjs';
import { seed } from './seed.mjs';

export function DemoSchoolProfile({ schoolId }: { schoolId: string }) {
  const [revision, setRevision] = React.useState(0);
  const [saved, setSaved] = React.useState(0);
  React.useEffect(() => {
    const onChanged = () => { setSaved(0); setRevision(value => value + 1); };
    window.addEventListener('demo-data-changed', onChanged);
    return () => window.removeEventListener('demo-data-changed', onChanged);
  }, []);
  const store = createDemoStore(getDemoStorage());
  const fixture = demoSchools.find(school => school.id === schoolId) || demoSchools[0];
  const defaults = { name: fixture.name, location: fixture.location, timezone: fixture.timeZone, setup_complete: false, weekday_closed: false, weekday_open: '', weekday_close: '', weekend_closed: true };
  const profile = { ...defaults, ...store.load(schoolId, seed).schoolProfile };
  const api = React.useCallback<Api>(async (_path, method, body) => {
    const data = store.load(schoolId, seed);
    if (method === 'PUT') {
      const next: Record<string, unknown> = { name: body!.name, location: body!.location, timezone: body!.timezone, setup_complete: true };
      for (const group of ['weekday', 'weekend']) {
        const hours = body![group] as { closed?: boolean; open?: string; close?: string };
        next[`${group}_closed`] = Boolean(hours.closed);
        next[`${group}_open`] = hours.closed ? null : hours.open;
        next[`${group}_close`] = hours.closed ? null : hours.close;
      }
      data.schoolProfile = next;
      store.save(schoolId, data);
      window.dispatchEvent(new CustomEvent('demo-data-changed'));
      return schoolId;
    }
    return [{ ...defaults, ...data.schoolProfile }];
  }, [schoolId]);
  return <>
    <PageHeading label="Pengaturan Sekolah" description="Profil dan jam operasional sekolah." />
    <div className="demo-banner"><Icon name="info" /><p>{isPublicDemoPath() ? 'Simulasi sementara selama tab ini dibuka. Tidak mengubah data atau akses live.' : 'Simulasi lokal di browser ini. Tidak mengubah data atau akses live.'}</p>{isPublicDemoPath() && <Button sm icon="rotate" data-action="reset-demo" onClick={() => window.dispatchEvent(new CustomEvent('demo-request-reset'))}>Atur ulang demo</Button>}</div>
    <SchoolProfile key={revision} school={{ id: schoolId, name: profile.name, location: profile.location, timezone: profile.timezone, setup_complete: profile.setup_complete, role: 'owner' }} api={api} saved={saved}
      showHeading={false}
      successMessage="Perubahan demo berhasil disimpan."
      onSaved={async () => { setSaved(Date.now()); setRevision(value => value + 1); }} retryAccess={() => setRevision(value => value + 1)} />
  </>;
}
