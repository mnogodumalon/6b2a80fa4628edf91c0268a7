import type { Beurteilungen, Krankmeldungen, Schichten, Urlaubsantraege } from './app';

export type EnrichedSchichten = Schichten & {
  mitarbeiterName: string;
};

export type EnrichedUrlaubsantraege = Urlaubsantraege & {
  mitarbeiterName: string;
};

export type EnrichedKrankmeldungen = Krankmeldungen & {
  mitarbeiterName: string;
};

export type EnrichedBeurteilungen = Beurteilungen & {
  mitarbeiterName: string;
};
