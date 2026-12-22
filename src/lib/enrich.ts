import type { EnrichedBeurteilungen, EnrichedKrankmeldungen, EnrichedSchichten, EnrichedUrlaubsantraege } from '@/types/enriched';
import type { Beurteilungen, Krankmeldungen, Mitarbeiter, Schichten, Urlaubsantraege } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface SchichtenMaps {
  mitarbeiterMap: Map<string, Mitarbeiter>;
}

export function enrichSchichten(
  schichten: Schichten[],
  maps: SchichtenMaps
): EnrichedSchichten[] {
  return schichten.map(r => ({
    ...r,
    mitarbeiterName: resolveDisplay(r.fields.mitarbeiter, maps.mitarbeiterMap, 'vorname', 'nachname'),
  }));
}

interface UrlaubsantraegeMaps {
  mitarbeiterMap: Map<string, Mitarbeiter>;
}

export function enrichUrlaubsantraege(
  urlaubsantraege: Urlaubsantraege[],
  maps: UrlaubsantraegeMaps
): EnrichedUrlaubsantraege[] {
  return urlaubsantraege.map(r => ({
    ...r,
    mitarbeiterName: resolveDisplay(r.fields.mitarbeiter, maps.mitarbeiterMap, 'vorname', 'nachname'),
  }));
}

interface KrankmeldungenMaps {
  mitarbeiterMap: Map<string, Mitarbeiter>;
}

export function enrichKrankmeldungen(
  krankmeldungen: Krankmeldungen[],
  maps: KrankmeldungenMaps
): EnrichedKrankmeldungen[] {
  return krankmeldungen.map(r => ({
    ...r,
    mitarbeiterName: resolveDisplay(r.fields.mitarbeiter, maps.mitarbeiterMap, 'vorname', 'nachname'),
  }));
}

interface BeurteilungenMaps {
  mitarbeiterMap: Map<string, Mitarbeiter>;
}

export function enrichBeurteilungen(
  beurteilungen: Beurteilungen[],
  maps: BeurteilungenMaps
): EnrichedBeurteilungen[] {
  return beurteilungen.map(r => ({
    ...r,
    mitarbeiterName: resolveDisplay(r.fields.mitarbeiter, maps.mitarbeiterMap, 'vorname', 'nachname'),
  }));
}
