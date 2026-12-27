import { useId, useState } from 'preact/hooks';
import { S } from '../content/strings';
import { emptyProgress } from '../domain/progress';
import { OUTFITS } from '../domain/rewards';
import type { LearnerRecord, Settings } from '../domain/types';
import { ImportError, MAX_IMPORT_BYTES, MAX_PROFILES, exportText, parseImport } from '../storage/transfer';
import { Bit } from './Bit';
import { useApp } from './context';
import { newId } from './id';
import { Confirm, Title } from './parts';
import { play } from './sound';

const T = S.settings;
const PREVIEW = import.meta.env.MODE === 'preview';

function Switch({ label, help, on, set }: { label: string; help?: string; on: boolean; set(v: boolean): void }) {
  const id = useId();
  return (
    <div class="setting">
      <label><input type="checkbox" checked={on} aria-describedby={help ? id : undefined} onChange={(e) => set(e.currentTarget.checked)} /> {label}</label>
      {help && <p class="small" id={id}>{help}</p>}
    </div>
  );
}

export function SettingsScreen() {
  const { me, learners, settings: s, change, importAll, wipe, offline } = useApp();
  const set = (part: Partial<Settings>) => change((r) => ({ ...r, profile: { ...r.profile, settings: { ...r.profile.settings, ...part } } }));
  const [ask, setAsk] = useState<'reset' | 'wipe' | 'replace' | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [shown, setShown] = useState('');
  const [found, setFound] = useState<LearnerRecord[] | null>(null);
  const [pasted, setPasted] = useState('');
  const points = me.progress.lifetimePoints;

  const save = (records: LearnerRecord[]) => {
    const url = URL.createObjectURL(new Blob([exportText(records, new Date().toISOString())], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `bit-typing-${new Date().toLocaleDateString('sv')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  const copy = async () => {
    const text = exportText(learners, new Date().toISOString());
    try { await navigator.clipboard.writeText(text); setStatus(T.copied); } catch { setShown(text); setStatus(T.copyFail); }
  };
  const read = (text: string) => {
    setStatus('');
    try { setFound(parseImport(text)); setError(''); } catch (e) {
      setFound(null);
      setError(e instanceof ImportError ? e.message : 'This file could not be read. Nothing was changed.');
    }
  };
  const here = new Set(learners.map((l) => l.profile.id));
  const clash = found?.filter((r) => here.has(r.profile.id)) ?? [];
  const names = (rs: LearnerRecord[]) => rs.map((r) => r.profile.nickname).join(', ');
  const bring = async (records: LearnerRecord[]) => {
    if (new Set([...here, ...records.map((r) => r.profile.id)]).size > MAX_PROFILES) return setError(T.importLimit);
    if (await importAll(records)) { setStatus(T.imported(records.length)); setFound(null); setPasted(''); }
  };
  const radio = <V extends string | number>(name: string, value: V, options: [V, string][], pick: (v: V) => void) => (
    <div class="radios">{options.map(([v, label]) => <label key={v}><input type="radio" name={name} checked={value === v} onChange={() => pick(v)} /> {label}</label>)}</div>
  );

  return (
    <section class="page settings">
      <Title>{T.title}</Title>
      <p class="quiet">{T.forWho(me.profile.nickname)}</p>
      <div class="two">
        <section>
          <h2>{T.typing}</h2>
          <Switch label={T.untimed} help={T.untimedHelp} on={s.untimed} set={(untimed) => set({ untimed })} />
          <Switch label={T.keyboard} on={s.showKeyboard} set={(showKeyboard) => set({ showKeyboard })} />
          <Switch label={T.fingers} on={s.showFingers} set={(showFingers) => set({ showFingers })} />
          <h2>{T.sound}</h2>
          <Switch label={T.soundOn} on={s.sound} set={(sound) => set({ sound })} />
          <div class="setting"><label for="volume">{T.volume}</label><input id="volume" type="range" min="0" max="100" step="5" value={Math.round(s.volume * 100)} onChange={(e) => set({ volume: Number(e.currentTarget.value) / 100 })} /><button onClick={() => play('done', s.volume)}>{T.testSound}</button></div>
        </section>
        <section>
          <h2>{T.looks}</h2>
          <fieldset><legend>{T.text}</legend>{radio('text', s.textSize, [[1, T.sizes[0]], [1.25, T.sizes[1]], [1.5, T.sizes[2]]] as [Settings['textSize'], string][], (textSize) => set({ textSize }))}</fieldset>
          <fieldset><legend>{T.motion}</legend>{radio('motion', s.motion, Object.entries(T.motions) as [Settings['motion'], string][], (motion) => set({ motion }))}</fieldset>
          <Switch label={T.contrast} on={s.highContrast} set={(highContrast) => set({ highContrast })} />
        </section>
      </div>
      <fieldset class="outfits"><legend>{T.outfit}</legend><p class="small">{T.outfitHelp}</p>
        <div>{OUTFITS.map((o) => { const ok = points >= o.at; return <label key={o.id} class={ok ? '' : 'no'}><Bit outfit={o.id} size={72} /><span><input type="radio" name="outfit" disabled={!ok} checked={s.outfit === o.id} onChange={() => set({ outfit: o.id })} /> {o.name}</span>{!ok && <small>{T.needs(o.at)}</small>}</label>; })}</div>
      </fieldset>

      <h2>{T.data}</h2>
      <p>{T.dataHelp}</p>
      <div class="actions">
        {!PREVIEW && <><button onClick={() => save([me])}>{T.exportOne}</button><button onClick={() => save(learners)}>{T.exportAll}</button></>}
        <button onClick={copy}>{T.copyText}</button>
        {!PREVIEW && navigator.storage?.persist && <button onClick={async () => setStatus((await navigator.storage.persist()) ? T.persistYes : T.persistNo)}>{T.persist}</button>}
      </div>
      {shown && <label class="block">{T.exportText}<textarea readOnly rows={5} value={shown} onFocus={(e) => e.currentTarget.select()} /></label>}
      <p role="status" class="news">{status}</p>

      <h3>{T.importT}</h3>
      <label class="block">{T.importHelp}<input type="file" accept=".json,application/json" onChange={async (e) => {
        const f = e.currentTarget.files?.[0];
        const el = e.currentTarget;
        if (!f) return;
        if (f.size > MAX_IMPORT_BYTES) { setFound(null); setError('This file has a problem: it is larger than 2 MB. Nothing was changed.'); } else read(await f.text());
        el.value = '';
      }} /></label>
      <label class="block">{T.importPaste}<textarea rows={3} value={pasted} onInput={(e) => setPasted(e.currentTarget.value)} /></label>
      <button disabled={!pasted.trim()} onClick={() => read(pasted)}>{T.importRead}</button>
      <p role="alert" class="error">{error}</p>
      {found && (
        <div class="found">
          <p>{T.importFound(names(found))} {clash.length > 0 && T.importClash(names(clash))}</p>
          <div class="actions">
            {clash.length ? <><button onClick={() => bring(found.map((r) => (here.has(r.profile.id) ? { ...r, profile: { ...r.profile, id: newId() } } : r)))}>{T.importKeep}</button><button class="danger" onClick={() => setAsk('replace')}>{T.importReplace}</button></>
              : <button class="main" onClick={() => bring(found)}>{T.importAdd}</button>}
            <button onClick={() => setFound(null)}>{S.profiles.cancel}</button>
          </div>
        </div>
      )}
      <div class="actions spaced"><button class="danger" onClick={() => setAsk('reset')}>{T.resetOne}</button><button class="danger" onClick={() => setAsk('wipe')}>{T.wipe}</button></div>

      <h2>{T.about}</h2>
      <p>{PREVIEW ? T.preview : T.offline[offline]}</p>
      {!PREVIEW && <p>{T.license} <a href="./third-party-notices.txt">{T.notices}</a></p>}

      {ask === 'reset' && <Confirm title={T.resetTitle(me.profile.nickname)} body={T.resetBody} yes={T.resetYes} no={T.resetNo} onClose={() => setAsk(null)} onYes={() => change((r) => ({ profile: { ...r.profile, settings: { ...r.profile.settings, outfit: 'none' } }, progress: emptyProgress(), attempts: [] }))} />}
      {ask === 'wipe' && <Confirm title={T.wipeTitle} body={T.wipeBody} yes={T.wipeYes} no={T.wipeNo} onClose={() => setAsk(null)} onYes={wipe} />}
      {ask === 'replace' && found && <Confirm title={T.replaceTitle} body={T.replaceBody(names(clash))} yes={T.replaceYes} no={S.profiles.cancel} onClose={() => setAsk(null)} onYes={() => bring(found)} />}
    </section>
  );
}
