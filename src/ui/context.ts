import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Attempt, LearnerRecord, Settings } from '../domain/types';
import type { Outcome } from '../domain/progress';
import type { OfflineState } from '../storage/offline';

export interface App {
  learners: LearnerRecord[];
  me: LearnerRecord;
  persistent: boolean;
  offline: OfflineState;
  settings: Settings;
  finish(a: Attempt): Outcome;
  change(fn: (r: LearnerRecord) => LearnerRecord): void;
  choose(id: string): void;
  create(nickname: string): void;
  rename(id: string, nickname: string): void;
  remove(id: string): void;
  wipe(): void;
  importAll(records: LearnerRecord[]): Promise<boolean>;
  setBusy(busy: boolean): void;
}
export const AppContext = createContext<App | null>(null);
export const useApp = (): App => {
  const app = useContext(AppContext);
  if (!app) throw new Error('App context is missing.');
  return app;
};
export const go = (route: string): void => { location.hash = route; };
