import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { Mitarbeiter, Schichten, Urlaubsantraege, Krankmeldungen, Beurteilungen, Aushaenge, BewerbungAlsAushilfe } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { t } from '@/i18n';
import { loadRights, type Rights } from '@/lib/permissions';

/** Dashboard data + the OPTIMISTIC-WRITE API.
 *
 *  The per-entity setters (`set<Entity>`) are exported for exactly one job:
 *  optimistic updates on drag writes (onEventDrop / onEventResize /
 *  onCardMove). Call the setter FIRST — the bar/card lands instantly — then
 *  fire the PATCH in the background and call `fetchAll()` ONLY in the catch.
 *  Never await the PATCH before updating state (the UI freezes for the full
 *  round-trip on every drag) and never refetch after a successful write.
 *  There is no other mechanism (no `__optimistic`, no `mutate`).
 */
/** Entities this hook can load — the same keys the journey layer uses. */
export type DashboardEntity = 'mitarbeiter' | 'schichten' | 'urlaubsantraege' | 'krankmeldungen' | 'beurteilungen' | 'aushaenge' | 'bewerbung_als_aushilfe';

/** Silent re-read interval from the plan (generated): visitors or tools add records. */
const LIVE_MS = 15000;
/** The lists a tick re-reads — ONE request each; the rest waits for an event or the tab's return. */
const LIVE_ENTITIES: string[] = ["bewerbung_als_aushilfe"];
/** Marks a list the tick skipped: its rows and its forbidden state stay as they are. */
const SKIP = Symbol('skip');

export interface DashboardDataOptions {
  /** Entities this page does NOT need (picked through useRecordSearch instead).
   *  Every flow page mounts this hook on its own route, so without `omit` a
   *  page that searches 3.000 guests server-side would still pull all 3.000
   *  through the side door. */
  omit?: DashboardEntity[];
}

export function useDashboardData(options: DashboardDataOptions = {}) {
  // A string key, not the array: an inline `omit={['gaeste']}` is a new array
  // on every render and would restart the fetch forever.
  const omitKey = (options.omit ?? []).slice().sort().join('|');
  const [mitarbeiter, setMitarbeiter] = useState<Mitarbeiter[]>([]);
  const [schichten, setSchichten] = useState<Schichten[]>([]);
  const [urlaubsantraege, setUrlaubsantraege] = useState<Urlaubsantraege[]>([]);
  const [krankmeldungen, setKrankmeldungen] = useState<Krankmeldungen[]>([]);
  const [beurteilungen, setBeurteilungen] = useState<Beurteilungen[]>([]);
  const [aushaenge, setAushaenge] = useState<Aushaenge[]>([]);
  const [bewerbungAlsAushilfe, setBewerbungAlsAushilfe] = useState<BewerbungAlsAushilfe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  /** Lists the signed-in user may not read (403 on the platform). They load as
   *  empty and the rest of the page loads normally — one forbidden list used to
   *  empty the whole dashboard (05.10.2026). Hide a block whose list is here. */
  const [forbidden, setForbidden] = useState<DashboardEntity[]>([]);

  // Every list on its own: a 403 is „not yours“, any other failure is an error.
  const forbiddenRef = useRef<DashboardEntity[]>([]);
  const rightsRef = useRef<Rights | null>(null);
  const settle = useCallback((settled: PromiseSettledResult<unknown>[]) => {
    const rights = rightsRef.current;
    const denied: DashboardEntity[] = [];
    let failure: unknown = null;
    // null = this list failed for another reason, or the tick skipped it: its current data stays
    const pick = <T,>(i: number, key: DashboardEntity): T[] | null => {
      // a list the REPORTED rights give no read on is locked, whatever the data call answered
      // (rights stage 1: under REST v1 "not yours" and "empty" look the same in the data)
      if (rights && rights.lists[key]?.state === 'none') { denied.push(key); return []; }
      const s = settled[i];
      if (s.status === 'fulfilled') return s.value as T[];
      if (s.reason === SKIP) { if (forbiddenRef.current.includes(key)) denied.push(key); return null; }
      if ((s.reason as { status?: number } | null)?.status === 403) { denied.push(key); return []; }
      failure = failure ?? s.reason;
      return null;
    };
    { const rows = pick<Mitarbeiter>(0, 'mitarbeiter'); if (rows) setMitarbeiter(rows); }
    { const rows = pick<Schichten>(1, 'schichten'); if (rows) setSchichten(rows); }
    { const rows = pick<Urlaubsantraege>(2, 'urlaubsantraege'); if (rows) setUrlaubsantraege(rows); }
    { const rows = pick<Krankmeldungen>(3, 'krankmeldungen'); if (rows) setKrankmeldungen(rows); }
    { const rows = pick<Beurteilungen>(4, 'beurteilungen'); if (rows) setBeurteilungen(rows); }
    { const rows = pick<Aushaenge>(5, 'aushaenge'); if (rows) setAushaenge(rows); }
    { const rows = pick<BewerbungAlsAushilfe>(6, 'bewerbung_als_aushilfe'); if (rows) setBewerbungAlsAushilfe(rows); }
    forbiddenRef.current = denied;
    setForbidden(prev => (prev.join('|') === denied.join('|') ? prev : denied));
    return failure;
  }, []);

  const fetchAll = useCallback(async () => {
    setError(null);
    const omit = new Set(omitKey ? omitKey.split('|') : []);
    try {
      const [settled, rights] = await Promise.all([Promise.allSettled([
        omit.has('mitarbeiter') ? Promise.resolve([] as Mitarbeiter[]) : LivingAppsService.getMitarbeiter(),
        omit.has('schichten') ? Promise.resolve([] as Schichten[]) : LivingAppsService.getSchichten(),
        omit.has('urlaubsantraege') ? Promise.resolve([] as Urlaubsantraege[]) : LivingAppsService.getUrlaubsantraege(),
        omit.has('krankmeldungen') ? Promise.resolve([] as Krankmeldungen[]) : LivingAppsService.getKrankmeldungen(),
        omit.has('beurteilungen') ? Promise.resolve([] as Beurteilungen[]) : LivingAppsService.getBeurteilungen(),
        omit.has('aushaenge') ? Promise.resolve([] as Aushaenge[]) : LivingAppsService.getAushaenge(),
        omit.has('bewerbung_als_aushilfe') ? Promise.resolve([] as BewerbungAlsAushilfe[]) : LivingAppsService.getBewerbungAlsAushilfe(),
      ]), loadRights()]);
      rightsRef.current = rights;
      const failure = settle(settled);
      if (failure) throw failure;
    } catch (err) {
      setError(err instanceof Error ? err : new Error(t('data_load_failed')));
    } finally {
      setLoading(false);
    }
  }, [omitKey, settle]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    const omit = new Set(omitKey ? omitKey.split('|') : []);
    async function silentRefresh() {
      try {
        // a failed list keeps its stale data out of the way: settle() only
        // replaces what loaded or was refused
        settle(await Promise.allSettled([
          omit.has('mitarbeiter') ? Promise.resolve([] as Mitarbeiter[]) : LivingAppsService.getMitarbeiter(),
          omit.has('schichten') ? Promise.resolve([] as Schichten[]) : LivingAppsService.getSchichten(),
          omit.has('urlaubsantraege') ? Promise.resolve([] as Urlaubsantraege[]) : LivingAppsService.getUrlaubsantraege(),
          omit.has('krankmeldungen') ? Promise.resolve([] as Krankmeldungen[]) : LivingAppsService.getKrankmeldungen(),
          omit.has('beurteilungen') ? Promise.resolve([] as Beurteilungen[]) : LivingAppsService.getBeurteilungen(),
          omit.has('aushaenge') ? Promise.resolve([] as Aushaenge[]) : LivingAppsService.getAushaenge(),
          omit.has('bewerbung_als_aushilfe') ? Promise.resolve([] as BewerbungAlsAushilfe[]) : LivingAppsService.getBewerbungAlsAushilfe(),
        ]));
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    // assistant:data-changed comes from the assistant (<la-klar-assistant>)
    // after every mutation. The element additionally fires the legacy
    // dashboard-refresh event for OLD deployed bundles — do NOT subscribe to
    // both here, or every mutation fetches twice.
    window.addEventListener('assistant:data-changed', handleRefresh);
    // Records that arrive without the team (a visitor on a public page, a
    // tool) show up by themselves: a silent re-read every LIVE_MS while the
    // tab is visible, once on return (S-1/W-19, acceptance 4 — the moderation
    // saw new contributions only after a reload). 0 = events only.
    // the tick: only LIVE_ENTITIES, one request each
    const only = new Set(LIVE_ENTITIES);
    async function tick() {
      try {
        settle(await Promise.allSettled([
          !only.has('mitarbeiter') ? Promise.reject(SKIP) : omit.has('mitarbeiter') ? Promise.resolve([] as Mitarbeiter[]) : LivingAppsService.getMitarbeiter(),
          !only.has('schichten') ? Promise.reject(SKIP) : omit.has('schichten') ? Promise.resolve([] as Schichten[]) : LivingAppsService.getSchichten(),
          !only.has('urlaubsantraege') ? Promise.reject(SKIP) : omit.has('urlaubsantraege') ? Promise.resolve([] as Urlaubsantraege[]) : LivingAppsService.getUrlaubsantraege(),
          !only.has('krankmeldungen') ? Promise.reject(SKIP) : omit.has('krankmeldungen') ? Promise.resolve([] as Krankmeldungen[]) : LivingAppsService.getKrankmeldungen(),
          !only.has('beurteilungen') ? Promise.reject(SKIP) : omit.has('beurteilungen') ? Promise.resolve([] as Beurteilungen[]) : LivingAppsService.getBeurteilungen(),
          !only.has('aushaenge') ? Promise.reject(SKIP) : omit.has('aushaenge') ? Promise.resolve([] as Aushaenge[]) : LivingAppsService.getAushaenge(),
          !only.has('bewerbung_als_aushilfe') ? Promise.reject(SKIP) : omit.has('bewerbung_als_aushilfe') ? Promise.resolve([] as BewerbungAlsAushilfe[]) : LivingAppsService.getBewerbungAlsAushilfe(),
        ]));
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    const timer = LIVE_MS > 0 && only.size > 0 ? window.setInterval(() => { if (!document.hidden) void tick(); }, LIVE_MS) : null;
    const onVisible = () => { if (!document.hidden && LIVE_MS > 0) void silentRefresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('assistant:data-changed', handleRefresh);
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [omitKey, settle]);

  const mitarbeiterMap = useMemo(() => {
    const m = new Map<string, Mitarbeiter>();
    mitarbeiter.forEach(r => m.set(r.record_id, r));
    return m;
  }, [mitarbeiter]);

  return { mitarbeiter, setMitarbeiter, schichten, setSchichten, urlaubsantraege, setUrlaubsantraege, krankmeldungen, setKrankmeldungen, beurteilungen, setBeurteilungen, aushaenge, setAushaenge, bewerbungAlsAushilfe, setBewerbungAlsAushilfe, loading, error, fetchAll, forbidden, mitarbeiterMap };
}

/** The hook's return — the `data` prop of DashboardOverview in the Ready-Wrapper form. */
export type DashboardData = ReturnType<typeof useDashboardData>;