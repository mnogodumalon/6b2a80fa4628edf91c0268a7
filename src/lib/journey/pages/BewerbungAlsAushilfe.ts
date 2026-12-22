/**
 * useBewerbungAlsAushilfePage — the workings of the public page „bewerbung-als-aushilfe“, generated from the plan.
 * (designed page hook — a view `src/pages/public/BewerbungAlsAushilfeView.tsx` draws what it returns; without one the
 *  generated page `designed/BewerbungAlsAushilfe` draws it)
 *
 * Interessierte bewerben sich ohne Login als Aushilfe: Sie tragen Vorname, Nachname, E-Mail, Telefon, gewünschten Bereich und eine kurze Nachricht ein und senden die Bewerbung ab.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useBewerbungAlsAushilfePage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import { useMemo } from 'react';
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame, usePageLists, type PageList, type PageListDef } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const BewerbungAlsAushilfeSlug = 'bewerbung-als-aushilfe';

export type BewerbungAlsAushilfeState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type BewerbungAlsAushilfeFactKey = never;

export interface BewerbungAlsAushilfeFact {
  key: BewerbungAlsAushilfeFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface BewerbungAlsAushilfePage {
  state: BewerbungAlsAushilfeState;
  /** the link record's name, else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: BewerbungAlsAushilfeFact[];
  fact(key: BewerbungAlsAushilfeFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  /** the lists the page shows beside its main part, by entity — narrowed to the link record (and to the visitor's
   *  choice where the plan says so; `.waits` = the choice is not made yet) and ordered (draw them where they help the
   *  visitor; `text(r, key)` reads a field, a reference by its record's name) */
  lists: Record<string, PageList>;
  /** each input step's title, in the order of `entry`'s steps ('' = none; never „Schritt n“ when one is given) */
  stepTitles: string[];
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: BewerbungAlsAushilfeFactKey; label: string }> = [];
const HEAD: EntityKey | null = null;
/** the lists the page shows beside its main part (the plan's display lists) */
const LISTS_READ: PageListDef[] = [];

/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [["vorname", "nachname"], ["email", "telefon"], ["gewuenschter_bereich", "nachricht"]];
/** each step's title as the design named it ('' = none) — draw it on the step's chip and its „Weiter“ */
const STEP_TITLES: string[] = ["Über dich", "Kontakt", "Dein Wunsch"];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = true;

export function useBewerbungAlsAushilfePage(): BewerbungAlsAushilfePage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(BewerbungAlsAushilfeSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[BewerbungAlsAushilfeSlug], linkedId: base.linkedId, draftKey: BewerbungAlsAushilfeSlug, steps: STEPS, review: REVIEW, stepped: true });
  const { facts, fact } = usePageFacts(record, FACTS);
  // the choice a list narrows by may be the record the entry is about (the chosen teacher) — not a form value
  // (V2 on 0.0.680: the teacher's times waited for „Lehrkraft“ while she was chosen)
  const shownRef = ENTRIES[BewerbungAlsAushilfeSlug].shownRef;
  const listValues = useMemo(() => (shownRef && entry.subject ? { ...entry.form.values, [shownRef]: entry.subject.id } : entry.form.values),
    [shownRef, entry.subject, entry.form.values]);
  const lists = usePageLists(base.port, base.linkedId, LISTS_READ, listValues);
  const state: BewerbungAlsAushilfeState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, null),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    lists,
    stepTitles: STEP_TITLES,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
