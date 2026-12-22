/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'mitarbeiter'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.mitarbeiter.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.mitarbeiter.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.mitarbeiter.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.mitarbeiter              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   mitarbeiter: vorname, nachname, email, telefon, position, beschaeftigungsart, eintrittsdatum  ·  ← schichten (list + contextual +) · ← urlaubsantraege (list + contextual +) · ← krankmeldungen (list + contextual +) · ← beurteilungen (list + contextual +)
 *   schichten: datum, beginn, ende, bereich, mitarbeiter, status, bemerkung  ·  → mitarbeiter
 *   urlaubsantraege: mitarbeiter, von, bis, grund, status, antwort_chefin  ·  → mitarbeiter
 *   krankmeldungen: mitarbeiter, von, voraussichtlich_bis, bescheinigung, bemerkung  ·  → mitarbeiter
 *   beurteilungen: mitarbeiter, datum, bewertung, staerken, entwicklungsfelder, vertrauliche_notiz  ·  → mitarbeiter
 *   aushaenge: titel, text, gueltig_bis, wichtig
 *   bewerbung_als_aushilfe: vorname, nachname, email, telefon, gewuenschter_bereich, nachricht
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Mitarbeiter, Schichten, Urlaubsantraege, Krankmeldungen, Beurteilungen, Aushaenge, BewerbungAlsAushilfe } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichSchichten, enrichUrlaubsantraege, enrichKrankmeldungen, enrichBeurteilungen } from '@/lib/enrich';
import type { EnrichedSchichten, EnrichedUrlaubsantraege, EnrichedKrankmeldungen, EnrichedBeurteilungen } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { MitarbeiterDialog, type MitarbeiterDialogDefaults } from '@/components/dialogs/MitarbeiterDialog';
import { MitarbeiterDetails } from '@/components/details/MitarbeiterDetails';
import { SchichtenDialog, type SchichtenDialogDefaults } from '@/components/dialogs/SchichtenDialog';
import { SchichtenDetails } from '@/components/details/SchichtenDetails';
import { UrlaubsantraegeDialog, type UrlaubsantraegeDialogDefaults } from '@/components/dialogs/UrlaubsantraegeDialog';
import { UrlaubsantraegeDetails } from '@/components/details/UrlaubsantraegeDetails';
import { KrankmeldungenDialog, type KrankmeldungenDialogDefaults } from '@/components/dialogs/KrankmeldungenDialog';
import { KrankmeldungenDetails } from '@/components/details/KrankmeldungenDetails';
import { BeurteilungenDialog, type BeurteilungenDialogDefaults } from '@/components/dialogs/BeurteilungenDialog';
import { BeurteilungenDetails } from '@/components/details/BeurteilungenDetails';
import { AushaengeDialog, type AushaengeDialogDefaults } from '@/components/dialogs/AushaengeDialog';
import { AushaengeDetails } from '@/components/details/AushaengeDetails';
import { BewerbungAlsAushilfeDialog, type BewerbungAlsAushilfeDialogDefaults } from '@/components/dialogs/BewerbungAlsAushilfeDialog';
import { BewerbungAlsAushilfeDetails } from '@/components/details/BewerbungAlsAushilfeDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf, displayPart } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'mitarbeiter'; record: Mitarbeiter }
  | { type: 'schichten'; record: EnrichedSchichten }
  | { type: 'urlaubsantraege'; record: EnrichedUrlaubsantraege }
  | { type: 'krankmeldungen'; record: EnrichedKrankmeldungen }
  | { type: 'beurteilungen'; record: EnrichedBeurteilungen }
  | { type: 'aushaenge'; record: Aushaenge }
  | { type: 'bewerbungAlsAushilfe'; record: BewerbungAlsAushilfe };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  mitarbeiter: EntityCrudApi<Mitarbeiter, MitarbeiterDialogDefaults>;
  schichten: EntityCrudApi<Schichten, SchichtenDialogDefaults>;
  urlaubsantraege: EntityCrudApi<Urlaubsantraege, UrlaubsantraegeDialogDefaults>;
  krankmeldungen: EntityCrudApi<Krankmeldungen, KrankmeldungenDialogDefaults>;
  beurteilungen: EntityCrudApi<Beurteilungen, BeurteilungenDialogDefaults>;
  aushaenge: EntityCrudApi<Aushaenge, AushaengeDialogDefaults>;
  bewerbungAlsAushilfe: EntityCrudApi<BewerbungAlsAushilfe, BewerbungAlsAushilfeDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { mitarbeiter: Mitarbeiter[]; schichten: EnrichedSchichten[]; urlaubsantraege: EnrichedUrlaubsantraege[]; krankmeldungen: EnrichedKrankmeldungen[]; beurteilungen: EnrichedBeurteilungen[]; aushaenge: Aushaenge[]; bewerbungAlsAushilfe: BewerbungAlsAushilfe[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [mitarbeiterDialog, setMitarbeiterDialog] = useState<{ defaults?: MitarbeiterDialogDefaults; editing?: Mitarbeiter } | null>(null);
  const [schichtenDialog, setSchichtenDialog] = useState<{ defaults?: SchichtenDialogDefaults; editing?: Schichten } | null>(null);
  const [urlaubsantraegeDialog, setUrlaubsantraegeDialog] = useState<{ defaults?: UrlaubsantraegeDialogDefaults; editing?: Urlaubsantraege } | null>(null);
  const [krankmeldungenDialog, setKrankmeldungenDialog] = useState<{ defaults?: KrankmeldungenDialogDefaults; editing?: Krankmeldungen } | null>(null);
  const [beurteilungenDialog, setBeurteilungenDialog] = useState<{ defaults?: BeurteilungenDialogDefaults; editing?: Beurteilungen } | null>(null);
  const [aushaengeDialog, setAushaengeDialog] = useState<{ defaults?: AushaengeDialogDefaults; editing?: Aushaenge } | null>(null);
  const [bewerbungAlsAushilfeDialog, setBewerbungAlsAushilfeDialog] = useState<{ defaults?: BewerbungAlsAushilfeDialogDefaults; editing?: BewerbungAlsAushilfe } | null>(null);
  const enrichedSchichten = useMemo(() => enrichSchichten(data.schichten, { mitarbeiterMap: data.mitarbeiterMap }), [data.schichten, data.mitarbeiterMap]);
  const enrichedUrlaubsantraege = useMemo(() => enrichUrlaubsantraege(data.urlaubsantraege, { mitarbeiterMap: data.mitarbeiterMap }), [data.urlaubsantraege, data.mitarbeiterMap]);
  const enrichedKrankmeldungen = useMemo(() => enrichKrankmeldungen(data.krankmeldungen, { mitarbeiterMap: data.mitarbeiterMap }), [data.krankmeldungen, data.mitarbeiterMap]);
  const enrichedBeurteilungen = useMemo(() => enrichBeurteilungen(data.beurteilungen, { mitarbeiterMap: data.mitarbeiterMap }), [data.beurteilungen, data.mitarbeiterMap]);

  function detailMitarbeiter(record: Mitarbeiter, push = false) {
    const item: OverlayItem = { type: 'mitarbeiter', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitMitarbeiter(fields: Mitarbeiter['fields']) {
    const editing = mitarbeiterDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setMitarbeiter(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateMitarbeiterEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('mitarbeiter')} — ${t('crud_updated')}`, async () => {
        data.setMitarbeiter(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateMitarbeiterEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('mitarbeiter', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createMitarbeiterEntry(fields);
      undoToast(`${appLabel('mitarbeiter')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('mitarbeiter', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailSchichten(record: Schichten, push = false) {
    const rec = enrichedSchichten.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'schichten', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitSchichten(fields: Schichten['fields']) {
    const editing = schichtenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setSchichten(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateSchichtenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('schichten')} — ${t('crud_updated')}`, async () => {
        data.setSchichten(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateSchichtenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('schichten', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createSchichtenEntry(fields);
      undoToast(`${appLabel('schichten')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('schichten', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailUrlaubsantraege(record: Urlaubsantraege, push = false) {
    const rec = enrichedUrlaubsantraege.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'urlaubsantraege', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitUrlaubsantraege(fields: Urlaubsantraege['fields']) {
    const editing = urlaubsantraegeDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setUrlaubsantraege(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateUrlaubsantraegeEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('urlaubsantraege')} — ${t('crud_updated')}`, async () => {
        data.setUrlaubsantraege(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateUrlaubsantraegeEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('urlaubsantraege', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createUrlaubsantraegeEntry(fields);
      undoToast(`${appLabel('urlaubsantraege')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('urlaubsantraege', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailKrankmeldungen(record: Krankmeldungen, push = false) {
    const rec = enrichedKrankmeldungen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'krankmeldungen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitKrankmeldungen(fields: Krankmeldungen['fields']) {
    const editing = krankmeldungenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setKrankmeldungen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateKrankmeldungenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('krankmeldungen')} — ${t('crud_updated')}`, async () => {
        data.setKrankmeldungen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateKrankmeldungenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('krankmeldungen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createKrankmeldungenEntry(fields);
      undoToast(`${appLabel('krankmeldungen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('krankmeldungen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailBeurteilungen(record: Beurteilungen, push = false) {
    const rec = enrichedBeurteilungen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'beurteilungen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBeurteilungen(fields: Beurteilungen['fields']) {
    const editing = beurteilungenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBeurteilungen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBeurteilungenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('beurteilungen')} — ${t('crud_updated')}`, async () => {
        data.setBeurteilungen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBeurteilungenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('beurteilungen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createBeurteilungenEntry(fields);
      undoToast(`${appLabel('beurteilungen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('beurteilungen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailAushaenge(record: Aushaenge, push = false) {
    const item: OverlayItem = { type: 'aushaenge', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitAushaenge(fields: Aushaenge['fields']) {
    const editing = aushaengeDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setAushaenge(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateAushaengeEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('aushaenge')} — ${t('crud_updated')}`, async () => {
        data.setAushaenge(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateAushaengeEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('aushaenge', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createAushaengeEntry(fields);
      undoToast(`${appLabel('aushaenge')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('aushaenge', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailBewerbungAlsAushilfe(record: BewerbungAlsAushilfe, push = false) {
    const item: OverlayItem = { type: 'bewerbungAlsAushilfe', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBewerbungAlsAushilfe(fields: BewerbungAlsAushilfe['fields']) {
    const editing = bewerbungAlsAushilfeDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBewerbungAlsAushilfe(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBewerbungAlsAushilfeEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('bewerbung_als_aushilfe')} — ${t('crud_updated')}`, async () => {
        data.setBewerbungAlsAushilfe(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBewerbungAlsAushilfeEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('bewerbung_als_aushilfe', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createBewerbungAlsAushilfeEntry(fields);
      undoToast(`${appLabel('bewerbung_als_aushilfe')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('bewerbung_als_aushilfe', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <MitarbeiterDialog
        open={mitarbeiterDialog !== null}
        onClose={() => setMitarbeiterDialog(null)}
        onSubmit={submitMitarbeiter}
        defaultValues={mitarbeiterDialog?.defaults}
        recordId={mitarbeiterDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Mitarbeiter']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Mitarbeiter']}
      />
      <SchichtenDialog
        open={schichtenDialog !== null}
        onClose={() => setSchichtenDialog(null)}
        onSubmit={submitSchichten}
        defaultValues={schichtenDialog?.defaults}
        recordId={schichtenDialog?.editing?.record_id}
        mitarbeiterList={data.mitarbeiter}
        enablePhotoScan={AI_PHOTO_SCAN['Schichten']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Schichten']}
      />
      <UrlaubsantraegeDialog
        open={urlaubsantraegeDialog !== null}
        onClose={() => setUrlaubsantraegeDialog(null)}
        onSubmit={submitUrlaubsantraege}
        defaultValues={urlaubsantraegeDialog?.defaults}
        recordId={urlaubsantraegeDialog?.editing?.record_id}
        mitarbeiterList={data.mitarbeiter}
        enablePhotoScan={AI_PHOTO_SCAN['Urlaubsantraege']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Urlaubsantraege']}
      />
      <KrankmeldungenDialog
        open={krankmeldungenDialog !== null}
        onClose={() => setKrankmeldungenDialog(null)}
        onSubmit={submitKrankmeldungen}
        defaultValues={krankmeldungenDialog?.defaults}
        recordId={krankmeldungenDialog?.editing?.record_id}
        mitarbeiterList={data.mitarbeiter}
        enablePhotoScan={AI_PHOTO_SCAN['Krankmeldungen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Krankmeldungen']}
      />
      <BeurteilungenDialog
        open={beurteilungenDialog !== null}
        onClose={() => setBeurteilungenDialog(null)}
        onSubmit={submitBeurteilungen}
        defaultValues={beurteilungenDialog?.defaults}
        recordId={beurteilungenDialog?.editing?.record_id}
        mitarbeiterList={data.mitarbeiter}
        enablePhotoScan={AI_PHOTO_SCAN['Beurteilungen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Beurteilungen']}
      />
      <AushaengeDialog
        open={aushaengeDialog !== null}
        onClose={() => setAushaengeDialog(null)}
        onSubmit={submitAushaenge}
        defaultValues={aushaengeDialog?.defaults}
        recordId={aushaengeDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Aushaenge']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Aushaenge']}
      />
      <BewerbungAlsAushilfeDialog
        open={bewerbungAlsAushilfeDialog !== null}
        onClose={() => setBewerbungAlsAushilfeDialog(null)}
        onSubmit={submitBewerbungAlsAushilfe}
        defaultValues={bewerbungAlsAushilfeDialog?.defaults}
        recordId={bewerbungAlsAushilfeDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['BewerbungAlsAushilfe']}
        enablePhotoLocation={AI_PHOTO_LOCATION['BewerbungAlsAushilfe']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'mitarbeiter') {
            return (
              <>
                <RecordHeader title={displayNameOf('mitarbeiter', top.record.fields as Record<string, unknown>) || appLabel('mitarbeiter')} subtitle={top.record.fields.eintrittsdatum ? formatDate(top.record.fields.eintrittsdatum) : undefined} />
                <MitarbeiterDetails
                  record={top.record}
                  schichtenList={data.schichten}
                  onOpenSchichten={(r) => detailSchichten(r, true)}
                  onAddSchichten={perms.canWrite('schichten') ? () => setSchichtenDialog({ defaults: { mitarbeiter: createRecordUrl(APP_IDS.MITARBEITER, top.record.record_id) } }) : undefined}
                  urlaubsantraegeList={data.urlaubsantraege}
                  onOpenUrlaubsantraege={(r) => detailUrlaubsantraege(r, true)}
                  onAddUrlaubsantraege={perms.canWrite('urlaubsantraege') ? () => setUrlaubsantraegeDialog({ defaults: { mitarbeiter: createRecordUrl(APP_IDS.MITARBEITER, top.record.record_id) } }) : undefined}
                  krankmeldungenList={data.krankmeldungen}
                  onOpenKrankmeldungen={(r) => detailKrankmeldungen(r, true)}
                  onAddKrankmeldungen={perms.canWrite('krankmeldungen') ? () => setKrankmeldungenDialog({ defaults: { mitarbeiter: createRecordUrl(APP_IDS.MITARBEITER, top.record.record_id) } }) : undefined}
                  beurteilungenList={data.beurteilungen}
                  onOpenBeurteilungen={(r) => detailBeurteilungen(r, true)}
                  onAddBeurteilungen={perms.canWrite('beurteilungen') ? () => setBeurteilungenDialog({ defaults: { mitarbeiter: createRecordUrl(APP_IDS.MITARBEITER, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'schichten') {
            return (
              <>
                <RecordHeader title={displayNameOf('schichten', top.record.fields as Record<string, unknown>) || appLabel('schichten')} subtitle={top.record.fields.datum ? formatDate(top.record.fields.datum) : undefined} />
                <SchichtenDetails
                  record={top.record}
                  mitarbeiterList={data.mitarbeiter}
                  onOpenMitarbeiter={(r) => detailMitarbeiter(r, true)}
                />
              </>
            );
          }
          if (top.type === 'urlaubsantraege') {
            return (
              <>
                <RecordHeader title={displayNameOf('urlaubsantraege', top.record.fields as Record<string, unknown>) || appLabel('urlaubsantraege')} subtitle={top.record.fields.von ? formatDate(top.record.fields.von) : undefined} />
                <UrlaubsantraegeDetails
                  record={top.record}
                  mitarbeiterList={data.mitarbeiter}
                  onOpenMitarbeiter={(r) => detailMitarbeiter(r, true)}
                />
              </>
            );
          }
          if (top.type === 'krankmeldungen') {
            return (
              <>
                <RecordHeader title={displayNameOf('krankmeldungen', top.record.fields as Record<string, unknown>) || appLabel('krankmeldungen')} subtitle={top.record.fields.von ? formatDate(top.record.fields.von) : undefined} />
                <KrankmeldungenDetails
                  record={top.record}
                  mitarbeiterList={data.mitarbeiter}
                  onOpenMitarbeiter={(r) => detailMitarbeiter(r, true)}
                />
              </>
            );
          }
          if (top.type === 'beurteilungen') {
            return (
              <>
                <RecordHeader title={displayNameOf('beurteilungen', top.record.fields as Record<string, unknown>) || appLabel('beurteilungen')} subtitle={top.record.fields.datum ? formatDate(top.record.fields.datum) : undefined} />
                <BeurteilungenDetails
                  record={top.record}
                  mitarbeiterList={data.mitarbeiter}
                  onOpenMitarbeiter={(r) => detailMitarbeiter(r, true)}
                />
              </>
            );
          }
          if (top.type === 'aushaenge') {
            return (
              <>
                <RecordHeader title={displayNameOf('aushaenge', top.record.fields as Record<string, unknown>) || appLabel('aushaenge')} subtitle={top.record.fields.gueltig_bis ? formatDate(top.record.fields.gueltig_bis) : undefined} />
                <AushaengeDetails
                  record={top.record}
                />
              </>
            );
          }
          if (top.type === 'bewerbungAlsAushilfe') {
            return (
              <>
                <RecordHeader title={displayNameOf('bewerbung_als_aushilfe', top.record.fields as Record<string, unknown>) || appLabel('bewerbung_als_aushilfe')} subtitle={undefined} />
                <BewerbungAlsAushilfeDetails
                  record={top.record}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'mitarbeiter') return perms.canWrite('mitarbeiter');
          if (top.type === 'schichten') return perms.canWrite('schichten');
          if (top.type === 'urlaubsantraege') return perms.canWrite('urlaubsantraege');
          if (top.type === 'krankmeldungen') return perms.canWrite('krankmeldungen');
          if (top.type === 'beurteilungen') return perms.canWrite('beurteilungen');
          if (top.type === 'aushaenge') return perms.canWrite('aushaenge');
          if (top.type === 'bewerbungAlsAushilfe') return perms.canWrite('bewerbung_als_aushilfe');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'mitarbeiter') setMitarbeiterDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'schichten') setSchichtenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'urlaubsantraege') setUrlaubsantraegeDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'krankmeldungen') setKrankmeldungenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'beurteilungen') setBeurteilungenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'aushaenge') setAushaengeDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'bewerbungAlsAushilfe') setBewerbungAlsAushilfeDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    mitarbeiter: {
      openCreate: (defaults?: MitarbeiterDialogDefaults) => (perms.canWrite('mitarbeiter') ? setMitarbeiterDialog({ defaults }) : refuse()),
      openEdit: (record: Mitarbeiter) => (perms.canWrite('mitarbeiter') ? setMitarbeiterDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Mitarbeiter) => detailMitarbeiter(record, false),
      canWrite: perms.canWrite('mitarbeiter'),
    },
    schichten: {
      openCreate: (defaults?: SchichtenDialogDefaults) => (perms.canWrite('schichten') ? setSchichtenDialog({ defaults }) : refuse()),
      openEdit: (record: Schichten) => (perms.canWrite('schichten') ? setSchichtenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Schichten) => detailSchichten(record, false),
      canWrite: perms.canWrite('schichten'),
    },
    urlaubsantraege: {
      openCreate: (defaults?: UrlaubsantraegeDialogDefaults) => (perms.canWrite('urlaubsantraege') ? setUrlaubsantraegeDialog({ defaults }) : refuse()),
      openEdit: (record: Urlaubsantraege) => (perms.canWrite('urlaubsantraege') ? setUrlaubsantraegeDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Urlaubsantraege) => detailUrlaubsantraege(record, false),
      canWrite: perms.canWrite('urlaubsantraege'),
    },
    krankmeldungen: {
      openCreate: (defaults?: KrankmeldungenDialogDefaults) => (perms.canWrite('krankmeldungen') ? setKrankmeldungenDialog({ defaults }) : refuse()),
      openEdit: (record: Krankmeldungen) => (perms.canWrite('krankmeldungen') ? setKrankmeldungenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Krankmeldungen) => detailKrankmeldungen(record, false),
      canWrite: perms.canWrite('krankmeldungen'),
    },
    beurteilungen: {
      openCreate: (defaults?: BeurteilungenDialogDefaults) => (perms.canWrite('beurteilungen') ? setBeurteilungenDialog({ defaults }) : refuse()),
      openEdit: (record: Beurteilungen) => (perms.canWrite('beurteilungen') ? setBeurteilungenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Beurteilungen) => detailBeurteilungen(record, false),
      canWrite: perms.canWrite('beurteilungen'),
    },
    aushaenge: {
      openCreate: (defaults?: AushaengeDialogDefaults) => (perms.canWrite('aushaenge') ? setAushaengeDialog({ defaults }) : refuse()),
      openEdit: (record: Aushaenge) => (perms.canWrite('aushaenge') ? setAushaengeDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Aushaenge) => detailAushaenge(record, false),
      canWrite: perms.canWrite('aushaenge'),
    },
    bewerbungAlsAushilfe: {
      openCreate: (defaults?: BewerbungAlsAushilfeDialogDefaults) => (perms.canWrite('bewerbung_als_aushilfe') ? setBewerbungAlsAushilfeDialog({ defaults }) : refuse()),
      openEdit: (record: BewerbungAlsAushilfe) => (perms.canWrite('bewerbung_als_aushilfe') ? setBewerbungAlsAushilfeDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: BewerbungAlsAushilfe) => detailBewerbungAlsAushilfe(record, false),
      canWrite: perms.canWrite('bewerbung_als_aushilfe'),
    },
    enriched: { mitarbeiter: data.mitarbeiter, schichten: enrichedSchichten, urlaubsantraege: enrichedUrlaubsantraege, krankmeldungen: enrichedKrankmeldungen, beurteilungen: enrichedBeurteilungen, aushaenge: data.aushaenge, bewerbungAlsAushilfe: data.bewerbungAlsAushilfe },
  };
}
