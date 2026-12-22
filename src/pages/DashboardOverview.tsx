import { useMemo, useState } from 'react';
import { format, parseISO, startOfWeek, endOfWeek, addDays } from 'date-fns';
import { IconCalendarOff, IconBeach, IconVirus, IconSpeakerphone, IconUserPlus, IconCalendarPlus, IconPlus } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import { lookupKey } from '@/lib/formatters';
import { formatDate } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel, dateFnsLocale } from '@/i18n';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { CalendarWidget, type CalendarEvent } from '@/components/widgets/CalendarWidget';

const linkCls = 'inline-flex items-center gap-1.5 rounded-lg border border-input bg-card px-3 py-2 text-sm font-medium hover:bg-muted transition-colors';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { schichten, urlaubsantraege, krankmeldungen, aushaenge, bewerbungAlsAushilfe, forbidden } = data;
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type === 'urlaubsantraege' && lookupKey(top.record.fields.status) === 'beantragt') {
        const go = flowActionFor('urlaubsantraege', 'status', top.record.record_id, 'genehmigt');
        return go ? { label: tx('Entscheiden'), onClick: go } : undefined;
      }
      return undefined;
    },
  });
  const enrichedSchichten = crud.enriched.schichten;
  const enrichedUrlaub = crud.enriched.urlaubsantraege;
  const enrichedKrank = crud.enriched.krankmeldungen;

  const clock = useClock();
  const [onlyAbsent, setOnlyAbsent] = useState(false);

  const canSeeKrank = !forbidden.includes('krankmeldungen');
  const today = format(clock, 'yyyy-MM-dd');
  const weekStart = format(startOfWeek(clock, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(clock, { weekStartsOn: 1 }), 'yyyy-MM-dd');

  const derived = useMemo(() => {
    const shiftsToday = enrichedSchichten.filter(s => s.fields.datum?.slice(0, 10) === today && lookupKey(s.fields.status) !== 'ausgefallen');
    const urlaubWeek = enrichedUrlaub.filter(u =>
      lookupKey(u.fields.status) === 'genehmigt' && (u.fields.von?.slice(0, 10) ?? '') <= weekEnd && (u.fields.bis?.slice(0, 10) ?? u.fields.von?.slice(0, 10) ?? '') >= weekStart);
    const krankWeek = canSeeKrank ? enrichedKrank.filter(k =>
      (k.fields.von?.slice(0, 10) ?? '') <= weekEnd && (k.fields.voraussichtlich_bis?.slice(0, 10) ?? '9999-12-31') >= weekStart) : [];
    const krankNow = krankWeek.filter(k => (k.fields.von?.slice(0, 10) ?? '') <= today && (k.fields.voraussichtlich_bis?.slice(0, 10) ?? '9999-12-31') >= today);
    const offen = enrichedUrlaub
      .filter(u => lookupKey(u.fields.status) === 'beantragt')
      .sort((a, b) => (a.fields.von ?? '').localeCompare(b.fields.von ?? ''));
    const posts = aushaenge
      .filter(a => !a.fields.gueltig_bis || a.fields.gueltig_bis.slice(0, 10) >= today)
      .sort((a, b) => Number(!!b.fields.wichtig) - Number(!!a.fields.wichtig) || (a.fields.gueltig_bis ?? '9999').localeCompare(b.fields.gueltig_bis ?? '9999'));
    return { shiftsToday, urlaubWeek, krankWeek, krankNow, offen, posts };
  }, [enrichedSchichten, enrichedUrlaub, enrichedKrank, aushaenge, canSeeKrank, today, weekStart, weekEnd]);

  const events = useMemo<CalendarEvent[]>(() => {
    const out: CalendarEvent[] = [];
    if (!onlyAbsent) {
      for (const s of enrichedSchichten) {
        const d = s.fields.datum?.slice(0, 10);
        if (!d) continue;
        const ok = (t?: string) => !!t && /^\d{1,2}:\d{2}$/.test(t);
        const pad = (t: string) => (t.length === 4 ? `0${t}` : t);
        const timed = ok(s.fields.beginn);
        const st = lookupKey(s.fields.status);
        out.push({
          id: `schicht:${s.record_id}`,
          start: timed ? `${d}T${pad(s.fields.beginn!)}` : d,
          end: timed && ok(s.fields.ende) ? `${d}T${pad(s.fields.ende!)}` : undefined,
          title: s.mitarbeiterName || appLabel('schichten'),
          subtitle: [s.fields.bereich?.label, timed ? `${s.fields.beginn}${s.fields.ende ? `–${s.fields.ende}` : ''}` : ''].filter(Boolean).join(' · '),
          tone: st === 'ausgefallen' ? 'destructive' : st === 'bestaetigt' ? 'success' : 'default',
        });
      }
    }
    for (const u of derived.urlaubWeek) {
      const von = u.fields.von!.slice(0, 10);
      out.push({
        id: `urlaub:${u.record_id}`, start: von, end: u.fields.bis?.slice(0, 10) ?? von, allDay: true,
        title: `${u.mitarbeiterName} · ${tx('Urlaub')}`, tone: 'warning',
      });
    }
    for (const k of derived.krankWeek) {
      const von = k.fields.von!.slice(0, 10);
      out.push({
        id: `krank:${k.record_id}`, start: von, end: k.fields.voraussichtlich_bis?.slice(0, 10) ?? von, allDay: true,
        title: `${k.mitarbeiterName} · ${tx('krank')}`, tone: 'destructive',
      });
    }
    return out;
  }, [enrichedSchichten, derived.urlaubWeek, derived.krankWeek, onlyAbsent]);

  const openEvent = (ev: CalendarEvent) => {
    const [kind, id] = ev.id.split(':');
    if (kind === 'schicht') { const r = enrichedSchichten.find(x => x.record_id === id); if (r) crud.schichten.openDetail(r); }
    if (kind === 'urlaub') { const r = enrichedUrlaub.find(x => x.record_id === id); if (r) crud.urlaubsantraege.openDetail(r); }
    if (kind === 'krank') { const r = enrichedKrank.find(x => x.record_id === id); if (r) crud.krankmeldungen.openDetail(r); }
  };

  const absentNames = [...derived.urlaubWeek, ...derived.krankWeek].map(r => r.mitarbeiterName).filter(Boolean);
  const workingToday = derived.shiftsToday.map(s => s.mitarbeiterName).filter(Boolean);
  const unique = (xs: string[]) => Array.from(new Set(xs));

  let context: string;
  if (workingToday.length > 0) {
    context = absentNames.length > 0
      ? tx`Heute arbeiten ${namen(unique(workingToday))} — diese Woche fehlen ${namen(unique(absentNames))}.`
      : tx`Heute arbeiten ${namen(unique(workingToday))} — diese Woche sind alle da.`;
  } else if (absentNames.length > 0) {
    context = tx`Für heute ist noch keine Schicht geplant — diese Woche fehlen ${namen(unique(absentNames))}.`;
  } else {
    context = tx`Für heute ist noch keine Schicht geplant. Plane die Woche mit „Schicht einplanen“.`;
  }

  const newest = [...bewerbungAlsAushilfe].sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? ''));
  const nextShift = enrichedSchichten
    .filter(s => (s.fields.datum?.slice(0, 10) ?? '') > today)
    .sort((a, b) => (a.fields.datum ?? '').localeCompare(b.fields.datum ?? ''))[0];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
            <p className="text-sm text-muted-foreground mt-1">{context}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="#/intents/schicht-einplanen" className={linkCls}><IconCalendarPlus size={16} className="shrink-0" />{tx('Schicht einplanen')}</a>
            <a href="#/intents/urlaub-beantragen" className={linkCls}><IconBeach size={16} className="shrink-0" />{tx('Urlaub beantragen')}</a>
            <a href="#/intents/krankmelden" className={linkCls}><IconVirus size={16} className="shrink-0" />{tx('Krankmelden')}</a>
          </div>
        </div>
        {newest.length > 0 && !forbidden.includes('bewerbung_als_aushilfe') && (
          <button
            type="button"
            onClick={() => crud.bewerbungAlsAushilfe.openDetail(newest[0])}
            className="flex w-full items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-left text-sm hover:bg-primary/10 transition-colors"
          >
            <IconUserPlus size={16} className="shrink-0 text-primary" />
            <span className="min-w-0 truncate">
              <b>{countOf('bewerbung_als_aushilfe', newest.length, appLabel('bewerbung_als_aushilfe'))}</b>
              {' · '}{tx`zuletzt ${[newest[0].fields.vorname, newest[0].fields.nachname].filter(Boolean).join(' ')}`}
            </span>
          </button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Heute im Dienst')}
              value={unique(workingToday).length}
              icon={<IconCalendarPlus size={16} className="text-muted-foreground" />}
            />
            <StatStripItem
              title={tx('Fehlen diese Woche')}
              value={unique(absentNames).length}
              icon={<IconCalendarOff size={16} className="text-muted-foreground" />}
              tone={unique(absentNames).length > 0 ? 'warning' : 'default'}
              onClick={() => setOnlyAbsent(v => !v)}
              active={onlyAbsent}
            />
            <StatStripItem
              title={tx('Offene Anträge')}
              value={derived.offen.length}
              icon={<IconBeach size={16} className="text-muted-foreground" />}
              tone={derived.offen.length > 0 ? 'primary' : 'default'}
            />
            {canSeeKrank && (
              <StatStripItem
                title={tx('Aktuell krank')}
                value={unique(derived.krankNow.map(k => k.mitarbeiterName)).length}
                icon={<IconVirus size={16} className="text-muted-foreground" />}
                tone={derived.krankNow.length > 0 ? 'destructive' : 'default'}
              />
            )}
          </StatStrip>
        }
        primary={
          <CalendarWidget
            events={events}
            defaultView="week"
            weekLayout="board"
            views={['week', 'day', 'month', 'agenda']}
            locale={dateFnsLocale()}
            onEventClick={openEvent}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Offene Urlaubsanträge')}
              icon={<IconBeach size={16} />}
              items={derived.offen.map(u => {
                const go = flowActionFor('urlaubsantraege', 'status', u.record_id, 'genehmigt');
                return {
                  id: u.record_id,
                  title: u.mitarbeiterName || appLabel('urlaubsantraege'),
                  secondLine: <><span className="font-medium text-amber-600">{tx('beantragt')}</span><span className="text-muted-foreground"> · {formatDate(u.fields.von)} – {formatDate(u.fields.bis)}</span></>,
                  action: go ? { label: tx('Entscheiden'), onClick: go } : undefined,
                };
              })}
              onItemClick={id => { const r = enrichedUrlaub.find(x => x.record_id === id); if (r) crud.urlaubsantraege.openDetail(r); }}
              empty={{ text: tx('Keine offenen Anträge — alles entschieden.') }}
            />
            {canSeeKrank ? (
              <WorkList
                title={tx('Wer ist krank')}
                icon={<IconVirus size={16} />}
                items={derived.krankNow.map(k => ({
                  id: k.record_id,
                  title: k.mitarbeiterName || appLabel('krankmeldungen'),
                  secondLine: <span className="text-muted-foreground">{k.fields.voraussichtlich_bis ? tx`seit ${formatDate(k.fields.von)}, voraussichtlich bis ${formatDate(k.fields.voraussichtlich_bis)}` : tx`seit ${formatDate(k.fields.von)}`}</span>,
                }))}
                onItemClick={id => { const r = enrichedKrank.find(x => x.record_id === id); if (r) crud.krankmeldungen.openDetail(r); }}
                empty={{ text: nextShift ? tx`Niemand krank — nächste Schicht am ${format(parseISO(nextShift.fields.datum!), 'EEE d. MMM', { locale: dateFnsLocale() })}` : tx('Niemand krank gemeldet.') }}
              />
            ) : null}
            <WorkList
              title={tx('Aushänge')}
              icon={<IconSpeakerphone size={16} />}
              items={derived.posts.map(a => ({
                id: a.record_id,
                title: a.fields.titel ?? appLabel('aushaenge'),
                secondLine: <>
                  {a.fields.wichtig && <span className="font-medium text-destructive">{tx('wichtig')}</span>}
                  <span className="text-muted-foreground">{a.fields.wichtig ? ' · ' : ''}{a.fields.gueltig_bis ? tx`gültig bis ${formatDate(a.fields.gueltig_bis)}` : tx('unbefristet')}</span>
                </>,
              }))}
              onItemClick={id => { const r = aushaenge.find(x => x.record_id === id); if (r) crud.aushaenge.openDetail(r); }}
              empty={{
                text: tx('Keine aktuellen Aushänge.'),
                action: crud.aushaenge.canWrite ? { label: tx('Aushang schreiben'), onClick: () => crud.aushaenge.openCreate({}) } : undefined,
              }}
            />
          </>
        }
      />
      {crud.aushaenge.canWrite && derived.posts.length > 0 && (
        <div className="flex justify-end">
          <button type="button" className={linkCls} onClick={() => crud.aushaenge.openCreate({})}>
            <IconPlus size={16} className="shrink-0" />{tx('Neuer Aushang')}
          </button>
        </div>
      )}
      {crud.surfaces}
    </div>
  );
}
