/**
 * Occupancy semantics — DECIDED BY THE PLAN when it has a no_overlap check
 * (rendered below, generator-owned), else by the build agent, never by a
 * heuristic. Without a plan the Phase-2 orchestrator writes its decision to
 * `.intents-staging/occupancy.json` (stay pair, booked resource, statuses
 * that do not occupy); the integration step validates it against the app
 * metadata and renders it into the block below. Do not edit outside the markers.
 *
 * Both doors read this and nothing else: `occupancyFor` (internal flows AND
 * public pages) and the owner service (the public grant's occupancy read).
 * No rule for an entity = no availability calendar, no occupancy claim —
 * a plain date field pair is shown instead.
 *
 * Facts from the metadata — candidates, NOT decisions:
 *   - mitarbeiter: lookups position[service|kueche|theke], beschaeftigungsart[vollzeit|teilzeit|aushilfe]
 *   - schichten: applookups mitarbeiter→mitarbeiter · lookups bereich[service|kueche|theke], status[geplant|bestaetigt|getauscht|ausgefallen]
 *   - urlaubsantraege: date pairs von+bis · applookups mitarbeiter→mitarbeiter · lookups status[beantragt|genehmigt|abgelehnt]
 *   - krankmeldungen: date pairs von+voraussichtlich_bis · applookups mitarbeiter→mitarbeiter
 *   - beurteilungen: applookups mitarbeiter→mitarbeiter · lookups bewertung[bewertung_1|bewertung_2|bewertung_3|bewertung_4|bewertung_5]
 *   - aushaenge: no date pair, no references
 *   - bewerbung_als_aushilfe: lookups gewuenschter_bereich[service|kueche|theke]
 */
import type { EntityKey } from '@/lib/journey/rules';

export interface OccupancyRule {
  /** Arrival / departure fields (the departure day is exclusive). */
  from: string;
  to: string;
  /** applookup field naming the booked RESOURCE (room, vehicle, court).
   *  Omit when the entity itself is the one resource (a single holiday flat). */
  resource?: string;
  /** lookup field + the keys that mean "does NOT occupy" (cancelled, no-show). */
  statusField?: string;
  freeKeys?: string[];
}

export const OCCUPANCY: Partial<Record<EntityKey, OccupancyRule>> = {
  // <custom:occupancy>
  // decided by the plan (its no_overlap checks) — generator-owned, the build agent's decision is ignored
  urlaubsantraege: { from: 'von', to: 'bis', resource: 'mitarbeiter', statusField: 'status', freeKeys: ['abgelehnt'] },
  // </custom:occupancy>
};

/**
 * A record of the KEY entity is TAKEN while a record of `entity` points at it
 * through `field` — a slot with a booking, a seat with a ticket. Generated
 * from the plan's blocking `unique` check on that reference (05.10.2026:
 * the salon's public page offered booked slots again). Pickers on both
 * doors leave taken records out (useRecordSearch); a public page reads only
 * `field` of `entity` — never who booked. Generator-owned: no markers.
 */
export interface TakenRule {
  entity: EntityKey;
  field: string;
  /** F1: a taking record in one of these statuses takes nothing (a cancelled booking) */
  statusField?: string;
  freeKeys?: string[];
}

export const TAKEN_BY: Partial<Record<EntityKey, TakenRule>> = {
};
