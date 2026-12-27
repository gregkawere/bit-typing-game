import type { LearnerRecord } from '../domain/types';

/** One record per profile, so each write is atomic and profiles stay separate. */
export interface Repo {
  readonly persistent: boolean;
  list(): Promise<LearnerRecord[]>;
  put(record: LearnerRecord): Promise<void>;
  putMany(records: LearnerRecord[]): Promise<void>;
  /** Reads and writes in one transaction, so two open tabs cannot lose work. */
  update(id: string, change: (r: LearnerRecord) => LearnerRecord): Promise<LearnerRecord>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
  getActive(): Promise<string | null>;
  setActive(id: string | null): Promise<void>;
}

export const DB_NAME = 'bit-typing';
export const DB_VERSION = 1;

/**
 * Each entry upgrades the database by one version, inside the browser's own
 * upgrade transaction: if a step fails, the old data is left as it was.
 */
export const DB_STEPS: ((db: IDBDatabase, tx: IDBTransaction) => void)[] = [
  (db) => {
    db.createObjectStore('learners', { keyPath: 'profile.id' });
    db.createObjectStore('meta');
  },
];

const done = <T>(r: IDBRequest<T>): Promise<T> =>
  new Promise((ok, fail) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });

const finished = (tx: IDBTransaction): Promise<void> =>
  new Promise((ok, fail) => {
    tx.oncomplete = () => ok();
    tx.onabort = () => fail(tx.error ?? new Error('Storage transaction stopped.'));
    tx.onerror = () => fail(tx.error);
  });

export function openDatabase(
  factory: IDBFactory, name = DB_NAME, steps = DB_STEPS, version = DB_VERSION, timeoutMs = 4000,
): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const timer = setTimeout(() => fail(new Error('Storage did not answer.')), timeoutMs);
    const req = factory.open(name, version);
    req.onupgradeneeded = (e) => {
      for (let v = e.oldVersion; v < version; v++) steps[v]?.(req.result, req.transaction as IDBTransaction);
    };
    req.onsuccess = () => {
      clearTimeout(timer);
      req.result.onversionchange = () => req.result.close();
      ok(req.result);
    };
    req.onerror = () => { clearTimeout(timer); fail(req.error); };
  });
}

export function indexedDbRepo(db: IDBDatabase): Repo {
  const write = async (stores: string[], work: (tx: IDBTransaction) => void) => {
    const tx = db.transaction(stores, 'readwrite');
    const end = finished(tx);
    work(tx);
    await end;
  };
  return {
    persistent: true,
    list: () => done(db.transaction('learners').objectStore('learners').getAll() as IDBRequest<LearnerRecord[]>),
    put: (r) => write(['learners'], (tx) => { tx.objectStore('learners').put(r); }),
    putMany: (rs) => write(['learners'], (tx) => { for (const r of rs) tx.objectStore('learners').put(r); }),
    async update(id, change) {
      const tx = db.transaction('learners', 'readwrite');
      const end = finished(tx);
      const store = tx.objectStore('learners');
      const old = (await done(store.get(id))) as LearnerRecord | undefined;
      if (!old) { await end; throw new Error('That profile is no longer here.'); }
      const next = change(old);
      store.put(next);
      await end;
      return next;
    },
    remove: (id) => write(['learners'], (tx) => { tx.objectStore('learners').delete(id); }),
    clear: () => write(['learners', 'meta'], (tx) => { tx.objectStore('learners').clear(); tx.objectStore('meta').clear(); }),
    getActive: async () => ((await done(db.transaction('meta').objectStore('meta').get('active'))) as string | undefined) ?? null,
    setActive: (id) => write(['meta'], (tx) => { tx.objectStore('meta').put(id, 'active'); }),
  };
}

export function memoryRepo(start: LearnerRecord[] = []): Repo {
  const all = new Map(start.map((r) => [r.profile.id, structuredClone(r)]));
  let active: string | null = null;
  return {
    persistent: false,
    list: async () => [...all.values()].map((r) => structuredClone(r)),
    put: async (r) => { all.set(r.profile.id, structuredClone(r)); },
    putMany: async (rs) => { for (const r of rs) all.set(r.profile.id, structuredClone(r)); },
    async update(id, change) {
      const old = all.get(id);
      if (!old) throw new Error('That profile is no longer here.');
      const next = change(structuredClone(old));
      all.set(id, structuredClone(next));
      return next;
    },
    remove: async (id) => { all.delete(id); },
    clear: async () => { all.clear(); active = null; },
    getActive: async () => active,
    setActive: async (id) => { active = id; },
  };
}

/** Uses IndexedDB, or a temporary session when the browser refuses storage. */
export async function openRepo(): Promise<Repo> {
  try {
    const db = await openDatabase(indexedDB);
    const repo = indexedDbRepo(db);
    // Some private windows open the database but refuse to write to it.
    await repo.setActive(await repo.getActive());
    return repo;
  } catch {
    return memoryRepo();
  }
}
