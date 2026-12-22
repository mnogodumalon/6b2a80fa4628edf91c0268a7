// Auto-generated. Per-entity form-enhancements config for "Krankmeldungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["mitarbeiter", {"row": ["von", "voraussichtlich_bis"]}, "bemerkung"],
  defaults: {
    'von': { kind: 'today' },
    'voraussichtlich_bis': { kind: 'todayOffset', days: 3 },
  },
  computed: {
    '_krankmeldung_dauer_tage': { kind: 'dateDiff', from: 'von', to: 'voraussichtlich_bis', unit: 'days' },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
