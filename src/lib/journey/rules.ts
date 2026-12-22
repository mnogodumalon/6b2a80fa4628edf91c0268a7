/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'mitarbeiter' | 'schichten' | 'urlaubsantraege' | 'krankmeldungen' | 'beurteilungen' | 'aushaenge' | 'bewerbung_als_aushilfe';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "mitarbeiter": "vorname" | "nachname" | "email" | "telefon";
  "schichten": "beginn" | "ende" | "bemerkung";
  "urlaubsantraege": "grund" | "antwort_chefin";
  "krankmeldungen": "bemerkung";
  "beurteilungen": "staerken" | "entwicklungsfelder" | "vertrauliche_notiz";
  "aushaenge": "titel" | "text";
  "bewerbung_als_aushilfe": "vorname" | "nachname" | "email" | "telefon" | "nachricht";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "mitarbeiter": never;
  "schichten": "mitarbeiter";
  "urlaubsantraege": "mitarbeiter";
  "krankmeldungen": "mitarbeiter";
  "beurteilungen": "mitarbeiter";
  "aushaenge": never;
  "bewerbung_als_aushilfe": never;
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "mitarbeiter": {
    "key": "mitarbeiter",
    "appId": "6b2a80d1d04bb4010834c5da",
    "label": "Mitarbeiter",
    "pascal": "Mitarbeiter",
    "single": "MitarbeiterEntry"
  },
  "schichten": {
    "key": "schichten",
    "appId": "6b2a80d689971ff9c40f5abc",
    "label": "Schichten",
    "pascal": "Schichten",
    "single": "SchichtenEntry"
  },
  "urlaubsantraege": {
    "key": "urlaubsantraege",
    "appId": "6b2a80d715b9bdd90992254d",
    "label": "Urlaubsanträge",
    "pascal": "Urlaubsantraege",
    "single": "UrlaubsantraegeEntry"
  },
  "krankmeldungen": {
    "key": "krankmeldungen",
    "appId": "6b2a80d728d8d830a264a8e8",
    "label": "Krankmeldungen",
    "pascal": "Krankmeldungen",
    "single": "KrankmeldungenEntry"
  },
  "beurteilungen": {
    "key": "beurteilungen",
    "appId": "6b2a80d843577d6046862531",
    "label": "Beurteilungen",
    "pascal": "Beurteilungen",
    "single": "BeurteilungenEntry"
  },
  "aushaenge": {
    "key": "aushaenge",
    "appId": "6b2a80d8c00d4951cb0fde45",
    "label": "Aushänge",
    "pascal": "Aushaenge",
    "single": "AushaengeEntry"
  },
  "bewerbung_als_aushilfe": {
    "key": "bewerbung_als_aushilfe",
    "appId": "6b2a80d9cf0cc37f471218df",
    "label": "Bewerbung als Aushilfe",
    "pascal": "BewerbungAlsAushilfe",
    "single": "BewerbungAlsAushilfeEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "mitarbeiter": {
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "position": {
      "key": "position",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Position",
      "writable": true,
      "options": [
        "service",
        "kueche",
        "theke"
      ]
    },
    "beschaeftigungsart": {
      "key": "beschaeftigungsart",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Beschäftigungsart",
      "writable": true,
      "options": [
        "vollzeit",
        "teilzeit",
        "aushilfe"
      ]
    },
    "eintrittsdatum": {
      "key": "eintrittsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Eintrittsdatum",
      "writable": true
    }
  },
  "schichten": {
    "datum": {
      "key": "datum",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Datum",
      "writable": true
    },
    "beginn": {
      "key": "beginn",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Beginn",
      "writable": true,
      "maxLength": 4000
    },
    "ende": {
      "key": "ende",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Ende",
      "writable": true,
      "maxLength": 4000
    },
    "bereich": {
      "key": "bereich",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Bereich",
      "writable": true,
      "options": [
        "service",
        "kueche",
        "theke"
      ]
    },
    "mitarbeiter": {
      "key": "mitarbeiter",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Mitarbeiter",
      "writable": true,
      "targetAppId": "6b2a80d1d04bb4010834c5da",
      "targetEntity": "mitarbeiter"
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "geplant",
        "bestaetigt",
        "getauscht",
        "ausgefallen"
      ]
    },
    "bemerkung": {
      "key": "bemerkung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Bemerkung",
      "writable": true
    }
  },
  "urlaubsantraege": {
    "mitarbeiter": {
      "key": "mitarbeiter",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Mitarbeiter",
      "writable": true,
      "targetAppId": "6b2a80d1d04bb4010834c5da",
      "targetEntity": "mitarbeiter"
    },
    "von": {
      "key": "von",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Von",
      "writable": true
    },
    "bis": {
      "key": "bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Bis",
      "writable": true
    },
    "grund": {
      "key": "grund",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Grund",
      "writable": true
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Status",
      "writable": true,
      "options": [
        "beantragt",
        "genehmigt",
        "abgelehnt"
      ]
    },
    "antwort_chefin": {
      "key": "antwort_chefin",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Antwort der Chefin",
      "writable": true
    }
  },
  "krankmeldungen": {
    "mitarbeiter": {
      "key": "mitarbeiter",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Mitarbeiter",
      "writable": true,
      "targetAppId": "6b2a80d1d04bb4010834c5da",
      "targetEntity": "mitarbeiter"
    },
    "von": {
      "key": "von",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Von",
      "writable": true
    },
    "voraussichtlich_bis": {
      "key": "voraussichtlich_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Voraussichtlich bis",
      "writable": true
    },
    "bescheinigung": {
      "key": "bescheinigung",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Bescheinigung",
      "writable": false
    },
    "bemerkung": {
      "key": "bemerkung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Bemerkung",
      "writable": true
    }
  },
  "beurteilungen": {
    "mitarbeiter": {
      "key": "mitarbeiter",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Mitarbeiter",
      "writable": true,
      "targetAppId": "6b2a80d1d04bb4010834c5da",
      "targetEntity": "mitarbeiter"
    },
    "datum": {
      "key": "datum",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Datum",
      "writable": true
    },
    "bewertung": {
      "key": "bewertung",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Bewertung",
      "writable": true,
      "options": [
        "bewertung_1",
        "bewertung_2",
        "bewertung_3",
        "bewertung_4",
        "bewertung_5"
      ]
    },
    "staerken": {
      "key": "staerken",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Stärken",
      "writable": true
    },
    "entwicklungsfelder": {
      "key": "entwicklungsfelder",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Entwicklungsfelder",
      "writable": true
    },
    "vertrauliche_notiz": {
      "key": "vertrauliche_notiz",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Vertrauliche Notiz",
      "writable": true
    }
  },
  "aushaenge": {
    "titel": {
      "key": "titel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Titel",
      "writable": true,
      "maxLength": 4000
    },
    "text": {
      "key": "text",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": true,
      "label": "Text",
      "writable": true
    },
    "gueltig_bis": {
      "key": "gueltig_bis",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Gültig bis",
      "writable": true
    },
    "wichtig": {
      "key": "wichtig",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Wichtig",
      "writable": true
    }
  },
  "bewerbung_als_aushilfe": {
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": true,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "gewuenschter_bereich": {
      "key": "gewuenschter_bereich",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Gewünschter Bereich",
      "writable": true,
      "options": [
        "service",
        "kueche",
        "theke"
      ]
    },
    "nachricht": {
      "key": "nachricht",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Nachricht",
      "writable": true
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "mitarbeiter": [
    {
      "kind": "choice",
      "field": "position",
      "count": 3
    },
    {
      "kind": "choice",
      "field": "beschaeftigungsart",
      "count": 3
    }
  ],
  "schichten": [
    {
      "kind": "choice",
      "field": "bereich",
      "count": 3
    },
    {
      "kind": "choice",
      "field": "status",
      "count": 4
    },
    {
      "kind": "record",
      "field": "mitarbeiter",
      "targetEntity": "mitarbeiter"
    }
  ],
  "urlaubsantraege": [
    {
      "kind": "range",
      "from": "von",
      "to": "bis"
    },
    {
      "kind": "choice",
      "field": "status",
      "count": 3
    },
    {
      "kind": "record",
      "field": "mitarbeiter",
      "targetEntity": "mitarbeiter"
    }
  ],
  "krankmeldungen": [
    {
      "kind": "range",
      "from": "von",
      "to": "voraussichtlich_bis"
    },
    {
      "kind": "record",
      "field": "mitarbeiter",
      "targetEntity": "mitarbeiter"
    }
  ],
  "beurteilungen": [
    {
      "kind": "choice",
      "field": "bewertung",
      "count": 5
    },
    {
      "kind": "record",
      "field": "mitarbeiter",
      "targetEntity": "mitarbeiter"
    }
  ],
  "aushaenge": [],
  "bewerbung_als_aushilfe": [
    {
      "kind": "choice",
      "field": "gewuenschter_bereich",
      "count": 3
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "mitarbeiter": [
    "vorname",
    "nachname"
  ],
  "schichten": [
    "beginn"
  ],
  "urlaubsantraege": [
    "grund"
  ],
  "krankmeldungen": [
    "bemerkung"
  ],
  "beurteilungen": [
    "staerken"
  ],
  "aushaenge": [
    "titel"
  ],
  "bewerbung_als_aushilfe": [
    "vorname",
    "nachname"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
