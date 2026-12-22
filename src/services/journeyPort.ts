/**
 * The INTERNAL door of the journey port — authenticated, via LivingAppsService.
 * GENERATED: one lister and one creator per entity. Do not edit.
 *
 *   import { servicePort } from '@/services/journeyPort';
 *
 * Intent pages hand this to `useJourneySubmit` and to shared step blocks. It
 * exposes only list · create · ref — the public subset — so a step written
 * against it also runs on a public page. Undo, edit and delete stay on the
 * page itself (LivingAppsService), never inside a shared step.
 */
import { LivingAppsService, createRecordUrl, type RecordQuery } from '@/services/livingAppsService';
import { toWirePayload, type InternalJourneyPort, type JourneyRecord } from '@/lib/journey/port';
import { buildSearchFilter, byIdFilter, combineFilters } from '@/lib/journey/search';
import type { EntityKey } from '@/lib/journey/rules';

type RawRecord = { record_id: string; fields: Record<string, unknown>; createdat?: string | null };
type RawMutation = { record_id: string; fields?: Record<string, unknown>; created_at?: string | null };

const listers: Record<EntityKey, () => Promise<RawRecord[]>> = {
  'mitarbeiter': () => LivingAppsService.getMitarbeiter() as Promise<RawRecord[]>,
  'schichten': () => LivingAppsService.getSchichten() as Promise<RawRecord[]>,
  'urlaubsantraege': () => LivingAppsService.getUrlaubsantraege() as Promise<RawRecord[]>,
  'krankmeldungen': () => LivingAppsService.getKrankmeldungen() as Promise<RawRecord[]>,
  'beurteilungen': () => LivingAppsService.getBeurteilungen() as Promise<RawRecord[]>,
  'aushaenge': () => LivingAppsService.getAushaenge() as Promise<RawRecord[]>,
  'bewerbung_als_aushilfe': () => LivingAppsService.getBewerbungAlsAushilfe() as Promise<RawRecord[]>,
};

/** The query/count half — the REST parameters the plain listers never send. */
const queriers: Record<EntityKey, (q: RecordQuery) => Promise<RawRecord[]>> = {
  'mitarbeiter': q => LivingAppsService.queryMitarbeiter(q) as Promise<RawRecord[]>,
  'schichten': q => LivingAppsService.querySchichten(q) as Promise<RawRecord[]>,
  'urlaubsantraege': q => LivingAppsService.queryUrlaubsantraege(q) as Promise<RawRecord[]>,
  'krankmeldungen': q => LivingAppsService.queryKrankmeldungen(q) as Promise<RawRecord[]>,
  'beurteilungen': q => LivingAppsService.queryBeurteilungen(q) as Promise<RawRecord[]>,
  'aushaenge': q => LivingAppsService.queryAushaenge(q) as Promise<RawRecord[]>,
  'bewerbung_als_aushilfe': q => LivingAppsService.queryBewerbungAlsAushilfe(q) as Promise<RawRecord[]>,
};

const counters: Record<EntityKey, (filter?: string, signal?: AbortSignal) => Promise<number>> = {
  'mitarbeiter': (filter, signal) => LivingAppsService.countMitarbeiter(filter, signal),
  'schichten': (filter, signal) => LivingAppsService.countSchichten(filter, signal),
  'urlaubsantraege': (filter, signal) => LivingAppsService.countUrlaubsantraege(filter, signal),
  'krankmeldungen': (filter, signal) => LivingAppsService.countKrankmeldungen(filter, signal),
  'beurteilungen': (filter, signal) => LivingAppsService.countBeurteilungen(filter, signal),
  'aushaenge': (filter, signal) => LivingAppsService.countAushaenge(filter, signal),
  'bewerbung_als_aushilfe': (filter, signal) => LivingAppsService.countBewerbungAlsAushilfe(filter, signal),
};

const creators: Record<EntityKey, (fields: Record<string, unknown>) => Promise<RawMutation>> = {
  'mitarbeiter': fields => LivingAppsService.createMitarbeiterEntry(fields as never),
  'schichten': fields => LivingAppsService.createSchichtenEntry(fields as never),
  'urlaubsantraege': fields => LivingAppsService.createUrlaubsantraegeEntry(fields as never),
  'krankmeldungen': fields => LivingAppsService.createKrankmeldungenEntry(fields as never),
  'beurteilungen': fields => LivingAppsService.createBeurteilungenEntry(fields as never),
  'aushaenge': fields => LivingAppsService.createAushaengeEntry(fields as never),
  'bewerbung_als_aushilfe': fields => LivingAppsService.createBewerbungAlsAushilfeEntry(fields as never),
};

const updaters: Record<EntityKey, (id: string, fields: Record<string, unknown>) => Promise<RawMutation>> = {
  'mitarbeiter': (id, fields) => LivingAppsService.updateMitarbeiterEntry(id, fields as never),
  'schichten': (id, fields) => LivingAppsService.updateSchichtenEntry(id, fields as never),
  'urlaubsantraege': (id, fields) => LivingAppsService.updateUrlaubsantraegeEntry(id, fields as never),
  'krankmeldungen': (id, fields) => LivingAppsService.updateKrankmeldungenEntry(id, fields as never),
  'beurteilungen': (id, fields) => LivingAppsService.updateBeurteilungenEntry(id, fields as never),
  'aushaenge': (id, fields) => LivingAppsService.updateAushaengeEntry(id, fields as never),
  'bewerbung_als_aushilfe': (id, fields) => LivingAppsService.updateBewerbungAlsAushilfeEntry(id, fields as never),
};

function toJourneyRecord(r: RawRecord): JourneyRecord {
  return { id: r.record_id, fields: r.fields ?? {}, createdAt: r.createdat ?? null };
}

export const servicePort: InternalJourneyPort = {
  door: 'internal',
  async list(entity, opts) {
    // Only a bare list(entity) (or an empty options object) takes the historic
    // load-everything path. ANY explicit option — `limit` included — goes to the
    // server: useRecordSearch's first page of a big entity must not pull the
    // whole table (live 2026-09-02: all 263 employees travelled for a limit-50
    // first page because `limit` alone did not count as a query).
    const usesQuery = !!opts && (opts.search !== undefined || opts.offset !== undefined
      || opts.orderby !== undefined || opts.fields !== undefined || opts.signal !== undefined
      || opts.limit !== undefined || opts.filter !== undefined);
    if (!usesQuery) {
      const rows = await listers[entity]();
      const limited = opts?.limit ? rows.slice(0, opts.limit) : rows;
      return limited.map(toJourneyRecord);
    }
    const filter = combineFilters(opts.filter, opts.search ? buildSearchFilter(opts.search.query, opts.search.fields) : undefined);
    const rows = await queriers[entity]({
      filter, orderby: opts.orderby, limit: opts.limit, offset: opts.offset, fields: opts.fields, signal: opts.signal,
    });
    return rows.map(toJourneyRecord);
  },
  async count(entity, opts) {
    const filter = combineFilters(opts?.filter, opts?.search ? buildSearchFilter(opts.search.query, opts.search.fields) : undefined);
    return counters[entity](filter, opts?.signal);
  },
  async get(entity, id) {
    // One query on the server, not the whole table: `r.id` is the vSQL name
    // of the record id (a live page wrote `r.record_id` and got a 400).
    const rows = await queriers[entity]({ filter: byIdFilter(id), limit: 1 });
    return rows[0] ? toJourneyRecord(rows[0]) : null;
  },
  async create(entity, values) {
    const r = await creators[entity](toWirePayload(entity, values, servicePort));
    return { id: r.record_id, fields: r.fields ?? {}, createdAt: r.created_at ?? null };
  },
  // The same payload rules as create — plain ids in, references shaped here.
  async update(entity, id, values) {
    const r = await updaters[entity](id, toWirePayload(entity, values, servicePort));
    return { id: r.record_id || id, fields: r.fields ?? {}, createdAt: r.created_at ?? null };
  },
  ref: (appId, recordId) => createRecordUrl(appId, recordId),
};
