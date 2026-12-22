import { useEffect, useRef, type ReactNode } from 'react';
import { IconArrowLeft, IconCircleCheck, IconLoader2 } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { useBewerbungAlsAushilfePage } from '@/lib/journey/pages/BewerbungAlsAushilfe';
import { Bound } from '@/components/blocks/Bound';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

const SLUG = 'bewerbung-als-aushilfe';

export default function BewerbungAlsAushilfeView() {
  const page = useBewerbungAlsAushilfePage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {page.base.linkedId
            ? tx('Dieser Link ist nicht mehr gültig. Bitte den aktuellen Link oder QR-Code verwenden.')
            : tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const lead = page.lead || tx('Du möchtest bei uns im Café aushelfen? Erzähl uns kurz, wer du bist und wo du mitarbeiten möchtest.');
  const W = e.wizard;
  const labels: Record<string, string | undefined> = { gewuenschter_bereich: tx('Wo möchtest du arbeiten?'), nachricht: tx('Kurze Nachricht') };
  const placeholders: Record<string, string | undefined> = {
    vorname: tx('Dein Vorname'), nachname: tx('Dein Nachname'), email: tx('name@beispiel.de'),
    telefon: tx('Falls wir dich anrufen dürfen'), nachricht: tx('Zum Beispiel: wann du Zeit hast oder was du schon kannst'),
  };

  const fieldGrid = (keys: string[]): ReactNode => (
    <div className="grid gap-4" data-entry-fields="">
      {keys.filter(k => e.fields.includes(k)).map(k => {
        const fb = e.fieldBlock(k);
        const drawn = <Bound key={k} form={e.form} name={k} label={labels[k]} placeholder={placeholders[k]} rows={4} />;
        return fb ? <CustomSlot key={k} slot={`${SLUG}/${fb.id}`} contract={fb} fallback={drawn} /> : drawn;
      })}
    </div>
  );

  const blocks = (place: 'before' | 'after'): ReactNode =>
    e.displayBlocks.filter(b => b.place === place).map(b => (
      <CustomSlot key={`${place}-${b.contract.id}`} slot={`${SLUG}/${b.contract.id}`} contract={b.contract} fallback={null} />
    ));

  let body: ReactNode;
  if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Gerade ist hier nichts zu beantworten. Schau später noch einmal vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <div
        ref={thanksRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-4 rounded-2xl bg-muted/50 p-5 outline-none sm:p-6"
        data-journey-success=""
        data-entry-state="done"
      >
        <IconCircleCheck size={40} stroke={1.5} className="text-emerald-600" aria-hidden="true" />
        <p className="text-xl font-semibold leading-snug">{tx('Danke für deine Bewerbung, wir melden uns bei dir.')}</p>
        {e.sent.length > 0 ? (
          <dl className="grid w-full gap-2 text-sm" data-entry-sent="">
            {e.sent.map(row => (
              <div key={row.key} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                <dt className="text-muted-foreground sm:w-40 sm:shrink-0">{row.label}</dt>
                <dd className="min-w-0 whitespace-pre-line break-words font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <Button type="button" variant="outline" className="min-h-11" onClick={e.another} data-journey-again="">
          {tx('Weitere Bewerbung abgeben')}
        </Button>
      </div>
    );
  } else {
    const sendState = e.submit.error ? (
      <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
    ) : e.blocked ? (
      <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
    ) : null;

    const sendLabel = tx('Bewerbung abschicken');
    body = W ? (
      <div className="flex flex-col gap-6">
        {blocks('before')}
        <p className="text-base font-medium" data-entry-question>{tx('Deine Bewerbung')}</p>
        <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain">
          {W.steps.map((keys, i) => {
            const n = i + 1;
            const title = page.stepTitles[i] || tx('Deine Angaben');
            const nextTitle = n === W.steps.length ? tx('Prüfen') : page.stepTitles[n] || undefined;
            return (
              <WizardStep key={`step-${n}`} label={title}>
                <form
                  onSubmit={ev => {
                    ev.preventDefault();
                    ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                  }}
                  noValidate
                  className="flex flex-col gap-4"
                  data-entry-state="form"
                  data-entry-step={n}
                >
                  {fieldGrid(keys)}
                  <StepNav onNext={W.check} nextStepLabel={nextTitle} />
                </form>
              </WizardStep>
            );
          })}
          {W.review ? (
            <WizardStep key="review" label={tx('Prüfen')}>
              <div className="flex flex-col gap-4">
                <SummaryStep
                  forms={[e.form]}
                  submit={e.submit}
                  confirmLabel={sendLabel}
                  variants={[{ id: 'send', label: sendLabel, confirm: () => e.send() }]}
                />
                {sendState}
              </div>
            </WizardStep>
          ) : null}
        </IntentWizardShell>
        {blocks('after')}
      </div>
    ) : (
      <div className="flex flex-col gap-6">
        {blocks('before')}
        <form onSubmit={ev => { void e.send(ev); }} noValidate className="flex flex-col gap-4" data-entry-state="form">
          <p className="text-base font-medium">{tx('Deine Bewerbung')}</p>
          {fieldGrid(e.fields)}
          {sendState}
          <div>
            <Button type="submit" disabled={e.submit.submitting} className="min-h-11 w-full sm:w-auto" data-journey-confirm="">
              {e.submit.submitting ? <IconLoader2 size={16} stroke={1.5} className="mr-2 animate-spin" aria-hidden="true" /> : <IconArrowLeft className="hidden" aria-hidden="true" />}
              {e.submit.submitting ? tx('Wird gesendet …') : sendLabel}
            </Button>
          </div>
        </form>
        {blocks('after')}
      </div>
    );
  }

  return (
    <PublicShell title={page.heading} description={lead}>
      {body}
    </PublicShell>
  );
}
