import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { lessonById } from '../content/curriculum';
import { S } from '../content/strings';
import { applyAttempt, isUnlocked, newRecord } from '../domain/progress';
import { wearable } from '../domain/rewards';
import type { LearnerRecord } from '../domain/types';
import { setUpOffline } from '../storage/offline';
import type { OfflineState } from '../storage/offline';
import type { Repo } from '../storage/repo';
import { Bit } from './Bit';
import { AdventureScreen, GardenScreen, LessonScreen } from './Play';
import { MapScreen, ProgressScreen, Welcome } from './Screens';
import { SettingsScreen } from './Settings';
import { AppContext, go } from './context';
import type { App as AppShape } from './context';
import { newId } from './id';
import { Title } from './parts';

const route = () => location.hash.replace(/^#/, '');
const NAV: [string, string][] = [['map', S.nav.map], ['garden', S.nav.garden], ['adventure', S.nav.adventure], ['progress', S.nav.progress], ['options', S.nav.settings]];

export function App({ repo, first, active }: { repo: Repo; first: LearnerRecord[]; active: string | null }) {
  const [learners, setLearners] = useState(first);
  const [meId, setMeId] = useState(active);
  const [path, setPath] = useState(route());
  const [offline, setOffline] = useState<OfflineState>('preparing');
  const [update, setUpdate] = useState<(() => void) | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveState, setSaveState] = useState<'ok' | 'failed' | 'saved'>('ok');
  const live = useRef(learners);
  live.current = learners;
  const unsaved = useRef(new Set<string>());
  /** Saves in progress. Shown on the root element, so tests can wait for them. */
  const pending = useRef(0);

  useLayoutEffect(() => {
    const on = () => setPath(route());
    addEventListener('hashchange', on);
    // The address may have changed while the page was starting.
    on();
    return () => removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    void setUpOffline({ onState: setOffline, onUpdate: (apply) => setUpdate(() => apply) });
  }, []);

  const me = learners.find((l) => l.profile.id === meId) ?? null;
  const settings = me?.profile.settings;

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${(settings?.textSize ?? 1) * 100}%`;
    root.dataset.contrast = settings?.highContrast ? 'high' : 'normal';
    root.dataset.motion = settings?.motion ?? 'system';
  }, [settings]);

  /** Shows the change at once, then saves it. A failed save stays visible until it works. */
  const attemptSave = async (ids: string[], work: () => Promise<unknown>): Promise<boolean> => {
    pending.current += 1;
    document.documentElement.dataset.saving = 'yes';
    try {
      await work();
      return true;
    } catch {
      ids.forEach((id) => unsaved.current.add(id));
      setSaveState('failed');
      return false;
    } finally {
      pending.current -= 1;
      if (pending.current === 0) document.documentElement.dataset.saving = 'no';
    }
  };
  const setAll = (next: LearnerRecord[]) => { live.current = next; setLearners(next); };
  const change = (id: string, fn: (r: LearnerRecord) => LearnerRecord): LearnerRecord => {
    const old = live.current.find((l) => l.profile.id === id) as LearnerRecord;
    const next = fn(old);
    setAll(live.current.map((l) => (l === old ? next : l)));
    // Apply the change to the stored record, which another tab may have moved on.
    void attemptSave([id], () => (unsaved.current.has(id) ? repo.put(next) : repo.update(id, fn)));
    return next;
  };
  const retry = async () => {
    try {
      await repo.putMany(live.current.filter((l) => unsaved.current.has(l.profile.id)));
      unsaved.current.clear();
      setSaveState('saved');
    } catch { setSaveState('failed'); }
  };

  const choose = (id: string) => { setMeId(id); void repo.setActive(id).catch(() => undefined); go('map'); };
  const create = (nickname: string) => {
    const r = newRecord(newId(), nickname, new Date().toISOString());
    setAll([...live.current, r]);
    void attemptSave([r.profile.id], () => repo.put(r));
    choose(r.profile.id);
  };
  const rename = (id: string, nickname: string) => { change(id, (r) => ({ ...r, profile: { ...r.profile, nickname } })); };
  const remove = (id: string) => {
    const before = live.current;
    void repo.remove(id).then(() => { setAll(live.current.filter((l) => l.profile.id !== id)); unsaved.current.delete(id); if (meId === id) setMeId(null); }, () => { setAll(before); setSaveState('failed'); });
  };
  const wipe = () => {
    void repo.clear().then(() => { setAll([]); unsaved.current.clear(); setMeId(null); go(''); }, () => setSaveState('failed'));
  };
  const importAll = async (records: LearnerRecord[]): Promise<boolean> => {
    try { await repo.putMany(records); } catch { setSaveState('failed'); return false; }
    const ids = new Set(records.map((r) => r.profile.id));
    setAll([...live.current.filter((l) => !ids.has(l.profile.id)), ...records]);
    return true;
  };

  const app = useMemo<AppShape | null>(() => me && {
    learners, me, persistent: repo.persistent, offline,
    settings: { ...me.profile.settings, outfit: wearable(me.profile.settings.outfit, me.progress.lifetimePoints) },
    finish: (a) => {
      const outcome = applyAttempt(live.current.find((l) => l.profile.id === me.profile.id) as LearnerRecord, a);
      change(me.profile.id, (r) => applyAttempt(r, a).record);
      return outcome;
    },
    change: (fn) => { change(me.profile.id, fn); }, choose, create, rename, remove, wipe, importAll, setBusy,
  }, [learners, me, offline]);

  const lesson = path.startsWith('lesson-') ? lessonById(path.slice(7)) : undefined;
  const page = !me || path === '' ? '' : path;
  useEffect(() => {
    const name = lesson?.title ?? NAV.find(([id]) => id === page)?.[1];
    document.title = name ? `${name} | ${S.appName}` : S.appName;
  }, [page]);

  const banners = (
    <div class="banners">
      {!repo.persistent && <p role="status">{S.storage.temporary}</p>}
      {saveState === 'failed' && <p role="alert">{S.storage.failed} <button onClick={retry}>{S.storage.retry}</button></p>}
      {saveState === 'saved' && <p role="status">{S.storage.saved}</p>}
      {update && !busy && <p role="status">{S.update.ready} <button onClick={update}>{S.update.apply}</button></p>}
    </div>
  );

  if (!app || page === '') {
    return <>{banners}<Welcome last={meId} learners={learners} onChoose={choose} onCreate={create} onRename={rename} onRemove={remove} /></>;
  }
  const body =
    lesson && isUnlocked(lesson, app.me.progress) ? <LessonScreen key={lesson.id} lesson={lesson} />
    : page === 'map' || lesson ? <MapScreen />
    : page === 'garden' ? <GardenScreen />
    : page === 'adventure' ? <AdventureScreen />
    : page === 'progress' ? <ProgressScreen />
    : page === 'options' ? <SettingsScreen />
    : <section class="page"><Title>{S.missing.title}</Title><p>{S.missing.body}</p><div class="actions"><button class="main" onClick={() => go('map')}>{S.results.map}</button></div></section>;
  return (
    <AppContext.Provider value={app}>
      <a class="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{S.nav.skip}</a>
      <header class="top">
        <a class="brand" href="#"><Bit size={44} outfit={app.settings.outfit} /><span>{app.me.profile.nickname} <small>{S.nav.people}</small></span></a>
        <nav aria-label={S.nav.main}>{NAV.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined}>{label}</a>)}</nav>
      </header>
      {banners}
      <main id="main" tabIndex={-1} key={`${meId}${page}`}>{body}</main>
    </AppContext.Provider>
  );
}
