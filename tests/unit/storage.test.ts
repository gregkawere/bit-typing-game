import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { applyAttempt, newRecord } from '../../src/domain/progress';
import type { LearnerRecord } from '../../src/domain/types';
import { DB_STEPS, indexedDbRepo, memoryRepo, openDatabase } from '../../src/storage/repo';
import { exportText, parseImport } from '../../src/storage/transfer';

const at = '2026-12-27T08:00:00.000Z';
const a = () => newRecord('a', 'Robin', at);
const b = () => newRecord('b', 'Sky', at);
const played = (r: LearnerRecord) => applyAttempt(r, {
  lessonId: 's0-check', curriculumVersion: 1, mode: 'journey', correct: 20, errors: 0, activeSeconds: 30, completedAt: at, completed: true, override: false,
}).record;

let factory: IDBFactory;
beforeEach(() => { factory = new IDBFactory(); });

describe.each([
  ['IndexedDB', async () => indexedDbRepo(await openDatabase(factory))],
  ['temporary session', async () => memoryRepo()],
])('%s', (_, make) => {
  it('keeps profiles apart', async () => {
    const repo = await make();
    await repo.putMany([a(), b()]);
    await repo.update('a', played);
    const all = Object.fromEntries((await repo.list()).map((r) => [r.profile.id, r]));
    expect(all.a?.progress.lifetimePoints).toBe(250);
    expect(all.b).toEqual(b());
    await repo.remove('a');
    expect((await repo.list()).map((r) => r.profile.id)).toEqual(['b']);
  });
  it('remembers who was playing, and clears everything', async () => {
    const repo = await make();
    await repo.put(a());
    await repo.setActive('a');
    expect(await repo.getActive()).toBe('a');
    await repo.clear();
    expect(await repo.list()).toEqual([]);
    expect(await repo.getActive()).toBeNull();
  });
  it('refuses to update a missing profile', async () => {
    await expect((await make()).update('nobody', played)).rejects.toThrow();
  });
});

describe('database', () => {
  it('keeps both results when two tabs save at the same time', async () => {
    const one = indexedDbRepo(await openDatabase(factory));
    const two = indexedDbRepo(await openDatabase(factory));
    await one.put(a());
    await Promise.all([one.update('a', played), two.update('a', played)]);
    expect((await one.list())[0]?.attempts).toHaveLength(2);
  });
  it('keeps saved data through an upgrade', async () => {
    const db = await openDatabase(factory);
    await indexedDbRepo(db).put(played(a()));
    db.close();
    const steps = [...DB_STEPS, (d: IDBDatabase) => { d.createObjectStore('later'); }];
    const next = await openDatabase(factory, 'bit-typing', steps, 2);
    expect([...next.objectStoreNames]).toContain('later');
    expect(await indexedDbRepo(next).list()).toEqual([played(a())]);
  });
  it('leaves the old data alone when an upgrade fails', async () => {
    const db = await openDatabase(factory);
    await indexedDbRepo(db).put(a());
    db.close();
    const broken = [...DB_STEPS, (_: IDBDatabase, tx: IDBTransaction) => { tx.objectStore('learners').clear(); tx.abort(); }];
    await expect(openDatabase(factory, 'bit-typing', broken, 2)).rejects.toBeTruthy();
    expect(await indexedDbRepo(await openDatabase(factory)).list()).toEqual([a()]);
  });
});

describe('export and import', () => {
  const file = (change: (f: Record<string, any>) => void = () => undefined) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const f = JSON.parse(exportText([played(a()), b()], at));
    change(f);
    return JSON.stringify(f);
  };
  it('brings back exactly what was saved', () => {
    expect(parseImport(file())).toEqual([played(a()), b()]);
  });
  it.each<[string, string]>([
    ['text that is not JSON', 'hello'], ['another kind of file', '{"format":"x"}'], ['a list', '[]'], ['nothing', 'null'],
    ['no profiles', file((f) => { f.learners = []; })],
    ['a repeated profile', file((f) => { f.learners[1] = f.learners[0]; })],
    ['a missing nickname', file((f) => { delete f.learners[0].profile.nickname; })],
    ['an odd id', file((f) => { f.learners[0].profile.id = '../<b>'; })],
    ['negative points', file((f) => { f.learners[0].progress.lifetimePoints = -5; })],
    ['a mastery score under 90', file((f) => { f.learners[0].progress.mastery['s0-check'].accuracy = 12; })],
    ['an unknown mode', file((f) => { f.learners[0].attempts[0].mode = 'race'; })],
    ['a bad date', file((f) => { f.learners[0].attempts[0].completedAt = 'soon'; })],
    ['too much history', file((f) => { f.learners[0].attempts = Array(201).fill(f.learners[0].attempts[0]); })],
    ['too many profiles', file((f) => { f.learners = Array.from({ length: 51 }, (_, i) => ({ ...f.learners[1], profile: { ...f.learners[1].profile, id: `p${i}` } })); })],
    ['a newer version', file((f) => { f.version = 99; })],
    ['an oversized file', ' '.repeat(2_000_001)],
  ])('refuses %s with a clear message', (_, text) => {
    expect(() => parseImport(text)).toThrow(/Nothing was changed/);
  });
  it('copies known fields only, so extras and prototype tricks are dropped', () => {
    const text = file((f) => { f.learners[0].extra = 1; f.learners[0].profile.html = '<script>'; })
      .replace('"overrides":[]', '"overrides":[],"__proto__":{"admin":true}');
    const [r] = parseImport(text);
    expect(r).toEqual(played(a()));
    expect((r?.progress as unknown as { admin?: boolean }).admin).toBeUndefined();
  });
  it('leaves out lessons this version does not have', () => {
    const [r] = parseImport(file((f) => { f.learners[0].progress.completed['s99-new'] = at; }));
    expect(r?.progress.completed).toEqual({ 's0-check': at });
  });
  it('migrates older files one step at a time, and refuses gaps', () => {
    const old = file((f) => { f.version = 1; f.players = f.learners; delete f.learners; });
    const rename = (f: Record<string, unknown>) => ({ ...f, learners: f.players });
    expect(parseImport(old, { 1: rename, 2: (f) => f }, 3)).toHaveLength(2);
    expect(() => parseImport(old, { 1: rename }, 3)).toThrow(/no longer supported/);
  });
});
