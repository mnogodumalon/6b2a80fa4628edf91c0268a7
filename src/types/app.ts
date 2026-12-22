import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Mitarbeiter {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    position?: LookupValue;
    beschaeftigungsart?: LookupValue;
    eintrittsdatum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Schichten {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    beginn?: string;
    ende?: string;
    bereich?: LookupValue;
    mitarbeiter?: RecordUrl; // applookup -> URL zu 'Mitarbeiter' Record
    status?: LookupValue;
    bemerkung?: string;
  };
}

export interface Urlaubsantraege {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    mitarbeiter?: RecordUrl; // applookup -> URL zu 'Mitarbeiter' Record
    von?: string; // Format: YYYY-MM-DD oder ISO String
    bis?: string; // Format: YYYY-MM-DD oder ISO String
    grund?: string;
    status?: LookupValue;
    antwort_chefin?: string;
  };
}

export interface Krankmeldungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    mitarbeiter?: RecordUrl; // applookup -> URL zu 'Mitarbeiter' Record
    von?: string; // Format: YYYY-MM-DD oder ISO String
    voraussichtlich_bis?: string; // Format: YYYY-MM-DD oder ISO String
    bescheinigung?: string;
    bemerkung?: string;
  };
}

export interface Beurteilungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    mitarbeiter?: RecordUrl; // applookup -> URL zu 'Mitarbeiter' Record
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    bewertung?: LookupValue;
    staerken?: string;
    entwicklungsfelder?: string;
    vertrauliche_notiz?: string;
  };
}

export interface Aushaenge {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    text?: string;
    gueltig_bis?: string; // Format: YYYY-MM-DD oder ISO String
    wichtig?: boolean;
  };
}

export interface BewerbungAlsAushilfe {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    gewuenschter_bereich?: LookupValue;
    nachricht?: string;
  };
}

export const APP_IDS = {
  MITARBEITER: '6b2a80d1d04bb4010834c5da',
  SCHICHTEN: '6b2a80d689971ff9c40f5abc',
  URLAUBSANTRAEGE: '6b2a80d715b9bdd90992254d',
  KRANKMELDUNGEN: '6b2a80d728d8d830a264a8e8',
  BEURTEILUNGEN: '6b2a80d843577d6046862531',
  AUSHAENGE: '6b2a80d8c00d4951cb0fde45',
  BEWERBUNG_ALS_AUSHILFE: '6b2a80d9cf0cc37f471218df',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'mitarbeiter': {
    position: [{ key: "service", get label() { return lookupLabel('mitarbeiter', 'position', "service") ?? "Service"; } }, { key: "kueche", get label() { return lookupLabel('mitarbeiter', 'position', "kueche") ?? "Küche"; } }, { key: "theke", get label() { return lookupLabel('mitarbeiter', 'position', "theke") ?? "Theke"; } }],
    beschaeftigungsart: [{ key: "vollzeit", get label() { return lookupLabel('mitarbeiter', 'beschaeftigungsart', "vollzeit") ?? "Vollzeit"; } }, { key: "teilzeit", get label() { return lookupLabel('mitarbeiter', 'beschaeftigungsart', "teilzeit") ?? "Teilzeit"; } }, { key: "aushilfe", get label() { return lookupLabel('mitarbeiter', 'beschaeftigungsart', "aushilfe") ?? "Aushilfe"; } }],
  },
  'schichten': {
    bereich: [{ key: "service", get label() { return lookupLabel('schichten', 'bereich', "service") ?? "Service"; } }, { key: "kueche", get label() { return lookupLabel('schichten', 'bereich', "kueche") ?? "Küche"; } }, { key: "theke", get label() { return lookupLabel('schichten', 'bereich', "theke") ?? "Theke"; } }],
    status: [{ key: "geplant", get label() { return lookupLabel('schichten', 'status', "geplant") ?? "geplant"; } }, { key: "bestaetigt", get label() { return lookupLabel('schichten', 'status', "bestaetigt") ?? "bestätigt"; } }, { key: "getauscht", get label() { return lookupLabel('schichten', 'status', "getauscht") ?? "getauscht"; } }, { key: "ausgefallen", get label() { return lookupLabel('schichten', 'status', "ausgefallen") ?? "ausgefallen"; } }],
  },
  'urlaubsantraege': {
    status: [{ key: "beantragt", get label() { return lookupLabel('urlaubsantraege', 'status', "beantragt") ?? "beantragt"; } }, { key: "genehmigt", get label() { return lookupLabel('urlaubsantraege', 'status', "genehmigt") ?? "genehmigt"; } }, { key: "abgelehnt", get label() { return lookupLabel('urlaubsantraege', 'status', "abgelehnt") ?? "abgelehnt"; } }],
  },
  'beurteilungen': {
    bewertung: [{ key: "bewertung_1", get label() { return lookupLabel('beurteilungen', 'bewertung', "bewertung_1") ?? "1"; } }, { key: "bewertung_2", get label() { return lookupLabel('beurteilungen', 'bewertung', "bewertung_2") ?? "2"; } }, { key: "bewertung_3", get label() { return lookupLabel('beurteilungen', 'bewertung', "bewertung_3") ?? "3"; } }, { key: "bewertung_4", get label() { return lookupLabel('beurteilungen', 'bewertung', "bewertung_4") ?? "4"; } }, { key: "bewertung_5", get label() { return lookupLabel('beurteilungen', 'bewertung', "bewertung_5") ?? "5"; } }],
  },
  'bewerbung_als_aushilfe': {
    gewuenschter_bereich: [{ key: "service", get label() { return lookupLabel('bewerbung_als_aushilfe', 'gewuenschter_bereich', "service") ?? "Service"; } }, { key: "kueche", get label() { return lookupLabel('bewerbung_als_aushilfe', 'gewuenschter_bereich', "kueche") ?? "Küche"; } }, { key: "theke", get label() { return lookupLabel('bewerbung_als_aushilfe', 'gewuenschter_bereich', "theke") ?? "Theke"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'mitarbeiter': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'position': 'lookup/select',
    'beschaeftigungsart': 'lookup/select',
    'eintrittsdatum': 'date/date',
  },
  'schichten': {
    'datum': 'date/date',
    'beginn': 'string/text',
    'ende': 'string/text',
    'bereich': 'lookup/select',
    'mitarbeiter': 'applookup/select',
    'status': 'lookup/select',
    'bemerkung': 'string/textarea',
  },
  'urlaubsantraege': {
    'mitarbeiter': 'applookup/select',
    'von': 'date/date',
    'bis': 'date/date',
    'grund': 'string/textarea',
    'status': 'lookup/select',
    'antwort_chefin': 'string/textarea',
  },
  'krankmeldungen': {
    'mitarbeiter': 'applookup/select',
    'von': 'date/date',
    'voraussichtlich_bis': 'date/date',
    'bescheinigung': 'file',
    'bemerkung': 'string/textarea',
  },
  'beurteilungen': {
    'mitarbeiter': 'applookup/select',
    'datum': 'date/date',
    'bewertung': 'lookup/radio',
    'staerken': 'string/textarea',
    'entwicklungsfelder': 'string/textarea',
    'vertrauliche_notiz': 'string/textarea',
  },
  'aushaenge': {
    'titel': 'string/text',
    'text': 'string/textarea',
    'gueltig_bis': 'date/date',
    'wichtig': 'bool',
  },
  'bewerbung_als_aushilfe': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'gewuenschter_bereich': 'lookup/select',
    'nachricht': 'string/textarea',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
  'mitarbeiter': [
    { field: 'mitarbeiter', entity: 'schichten' },
    { field: 'mitarbeiter', entity: 'urlaubsantraege' },
    { field: 'mitarbeiter', entity: 'krankmeldungen' },
    { field: 'mitarbeiter', entity: 'beurteilungen' },
  ],
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateMitarbeiter = StripLookup<Mitarbeiter['fields']>;
export type CreateSchichten = StripLookup<Schichten['fields']>;
export type CreateUrlaubsantraege = StripLookup<Urlaubsantraege['fields']>;
export type CreateKrankmeldungen = StripLookup<Krankmeldungen['fields']>;
export type CreateBeurteilungen = StripLookup<Beurteilungen['fields']>;
export type CreateAushaenge = StripLookup<Aushaenge['fields']>;
export type CreateBewerbungAlsAushilfe = StripLookup<BewerbungAlsAushilfe['fields']>;